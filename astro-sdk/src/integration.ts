/**
 * `@mapconductor/astro-sdk/integration`: add to astro.config.
 *
 * ```js
 * import mapconductor from '@mapconductor/astro-sdk/integration';
 * export default defineConfig({ integrations: [mapconductor()] });
 * ```
 *
 * - Serves js-sdk-core's tile service worker at /tile-sw.js. Without it, what
 *   is drawn as tiles (many markers, polylines, circles) is silently not drawn.
 * - Turns ```mapconductor blocks in Markdown into maps (MAP_DSL.md), with the
 *   map views of the provider packages installed (or those given as `mapViews`).
 */
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { copyFile, mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { basename, dirname, extname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import type { AstroIntegration } from 'astro';
import { remarkMapConductor, satteriMapConductor, type MapConductorPluginOptions, type MdNode } from './dsl/remark';
import { DSL_SCRIPT_TYPE } from './dsl/constants';
import type { DslModule, ElementDef, MapViewDefinition } from './dsl/schema';

const SW_PATH = '/tile-sw.js';
/** Where the files ```mapconductor blocks name (`asset` values) are served. */
const ASSET_DIR = '_mapconductor';

function tileServiceWorkerFile(): string {
  const require = createRequire(import.meta.url);
  return join(dirname(require.resolve('@mapconductor/js-sdk-core')), 'tile-sw.js');
}

export interface MapConductorOptions {
  /** The map views ```mapconductor blocks can use. Default: those of the provider packages installed. */
  mapViews?: MapViewDefinition[];
  /** The extension elements they can use. Default: those of the extension packages installed. */
  elements?: Record<string, ElementDef>;
}

interface Detected {
  mapViews: MapViewDefinition[];
  elements: Record<string, ElementDef>;
}

interface MarkdownProcessorConfig {
  name?: string;
  options?: { mdastPlugins?: unknown[]; features?: Record<string, unknown> };
}

/**
 * Sätteri as Astro resolves it (a dependency of astro, not of this package),
 * for parsing the Markdown of a bubble with the page's own features.
 */
async function loadSatteri(): Promise<{ markdownToMdast(text: string, options: object): { children?: MdNode[] } }> {
  const fromAstro = createRequire(createRequire(import.meta.url).resolve('astro'));
  const fromProcessor = createRequire(fromAstro.resolve('@astrojs/markdown-satteri'));
  // Imported by Node itself: this file runs in Vite's module runner, whose import()
  // cannot load Sätteri's native binding.
  const nativeImport = new Function('url', 'return import(url)') as (url: string) => Promise<never>;
  return nativeImport(pathToFileURL(fromProcessor.resolve('satteri')).href);
}

/** Registers the ```mapconductor plugin with the page's Markdown processor. */
async function registerMarkdownPlugin(
  processor: MarkdownProcessorConfig | undefined,
  plugin: MapConductorPluginOptions,
  updateConfig: (config: object) => unknown,
): Promise<void> {
  if (processor?.name === 'satteri' && processor.options) {
    const satteri = await loadSatteri();
    const features = { gfm: true, smartPunctuation: true, ...processor.options.features };
    const markdown = (text: string) => satteri.markdownToMdast(text, { features, position: false }).children ?? [];
    // The processor reads its options when it renders, so adding the plugin here is enough.
    processor.options.mdastPlugins = [...(processor.options.mdastPlugins ?? []), satteriMapConductor(plugin, markdown)];
    return;
  }
  updateConfig({ markdown: { remarkPlugins: [[remarkMapConductor, plugin]] } });
}

/** `name`'s package.json, looked up through node_modules from `from` up (packages need not export it). */
function packageJsonOf(name: string, from: string): { dir: string; json: Record<string, unknown> } | null {
  for (let dir = from; ; dir = dirname(dir)) {
    const file = join(dir, 'node_modules', name, 'package.json');
    if (existsSync(file)) return { dir: dirname(file), json: JSON.parse(readFileSync(file, 'utf8')) };
    if (dirname(dir) === dir) return null;
  }
}

/**
 * The `dsl` entries of the project's dependencies: every package whose
 * package.json says `"mapconductor": { "dsl": "./dsl" }` (a provider's map
 * views, an extension's elements, or another party's).
 */
async function installedDslModules(root: string): Promise<Detected> {
  const found: Detected = { mapViews: [], elements: {} };
  let project: Record<string, Record<string, string> | undefined>;
  try {
    project = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
  } catch {
    return found;
  }
  const ids: string[] = [];
  for (const name of Object.keys({ ...project.dependencies, ...project.devDependencies })) {
    const entry = (packageJsonOf(name, root)?.json.mapconductor as { dsl?: string } | undefined)?.dsl;
    if (entry) ids.push(`${name}/${entry.replace(/^\.\//, '')}`);
  }
  // All started before the first await: the module runner closes soon after astro.config is loaded.
  const loaded = await Promise.allSettled(ids.map((id) => import(/* @vite-ignore */ id) as Promise<{ default?: DslModule | MapViewDefinition[] }>));
  loaded.forEach((result, i) => {
    const id = ids[i];
    if (result.status === 'rejected') {
      console.warn(`[@mapconductor/astro-sdk] ${id} could not be loaded:`, result.reason);
      return;
    }
    const mod = result.value;
    const dsl: DslModule = Array.isArray(mod.default) ? { mapViews: mod.default } : (mod.default ?? {});
    found.mapViews.push(...(dsl.mapViews ?? []));
    for (const [element, def] of Object.entries(dsl.elements ?? {})) {
      if (element in found.elements) console.warn(`[@mapconductor/astro-sdk] ${element} is defined by two packages; ${id} is used`);
      found.elements[element] = def;
    }
  });
  return found;
}

const CONTENT_TYPES: Record<string, string> = {
  '.geojson': 'application/geo+json',
  '.json': 'application/json',
  '.kml': 'application/vnd.google-earth.kml+xml',
  '.kmz': 'application/vnd.google-earth.kmz',
  '.csv': 'text/csv',
  '.pmtiles': 'application/octet-stream',
};

/**
 * The files blocks name, served at /_mapconductor/<hash>/<name> (dev) and
 * written there (build).
 *
 * Kept in Astro's cache directory as well: Astro does not render a content
 * collection entry again while it is unchanged, so a build may write a page
 * that names a file this process never resolved.
 */
class Assets {
  /** Path under the site -> the file. */
  private readonly files = new Map<string, string>();
  base = '/';
  private store: string | null = null;

  /** Reads what earlier runs resolved (`cacheDir`: Astro's `config.cacheDir`). */
  open(cacheDir: string): void {
    this.store = join(cacheDir, 'mapconductor-assets.json');
    try {
      const saved = JSON.parse(readFileSync(this.store, 'utf8')) as Record<string, string>;
      for (const [served, file] of Object.entries(saved)) if (!this.files.has(served)) this.files.set(served, file);
    } catch {
      // None yet.
    }
  }

  resolve(path: string, documentPath: string | undefined): string {
    if (/^https?:\/\//i.test(path) || path.startsWith('/')) return path;
    if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(path)) throw new Error(`"${path}": a file is a path relative to the document or an http(s) URL`);
    if (!documentPath) throw new Error(`"${path}": a relative path needs the document's location`);
    const file = resolve(dirname(documentPath), path);
    if (!existsSync(file) || !statSync(file).isFile()) throw new Error(`"${path}": no such file (${file})`);
    const served = `${ASSET_DIR}/${hashOf(file)}/${basename(file)}`;
    if (this.files.get(served) !== file) {
      this.files.set(served, file);
      this.save();
    }
    return `${this.base}${served}`;
  }

  /** The file served at `served` (a path under the site), if it still has that content. */
  fileOf(served: string): string | null {
    const file = this.files.get(served);
    if (!file || !existsSync(file)) return null;
    return served.split('/')[1] === hashOf(file) ? file : null;
  }

  private save(): void {
    if (!this.store) return;
    try {
      mkdirSync(dirname(this.store), { recursive: true });
      writeFileSync(this.store, JSON.stringify(Object.fromEntries(this.files)));
    } catch (e) {
      console.warn('[@mapconductor/astro-sdk] could not save the list of files:', e);
    }
  }
}

const hashOf = (file: string) => createHash('sha256').update(readFileSync(file)).digest('hex').slice(0, 12);

/** The /_mapconductor/ files the built pages name. */
async function servedIn(dir: string): Promise<Set<string>> {
  const found = new Set<string>();
  const walk = async (d: string) => {
    for (const entry of await readdir(d, { withFileTypes: true })) {
      const path = join(d, entry.name);
      if (entry.isDirectory()) await walk(path);
      else if (entry.name.endsWith('.html')) {
        for (const m of (await readFile(path, 'utf8')).matchAll(new RegExp(`/(${ASSET_DIR}/[0-9a-f]{12}/[^"'&<>?#\\s]+)`, 'g'))) {
          found.add(decodeURIComponent(m[1]!));
        }
      }
    }
  };
  await walk(dir);
  return found;
}

/**
 * The page script: on a page with a ```mapconductor map, loads the elements,
 * the provider's map element and (for a map with vars or events) the
 * interpreter. Other pages load nothing more.
 */
function loaderScript(detected: Detected): string {
  const clients = new Map<string, string>(); // tag -> module
  for (const m of detected.mapViews) clients.set(m.tag, m.client);
  for (const def of Object.values(detected.elements)) if (def.client) clients.set(def.tag, def.client);
  // A block with vars adds elements later: the interpreter's map carries them in its script.
  const providers = [...clients]
    .map(([tag, client]) => `  if (document.querySelector(${JSON.stringify(tag)}) || hasScriptFor(${JSON.stringify(tag)})) import(${JSON.stringify(client)});`)
    .join('\n');
  return `
const hasScriptFor = (tag) => [...document.querySelectorAll('script[type="${DSL_SCRIPT_TYPE}"]')]
  .some((s) => s.textContent.includes('"tag":' + JSON.stringify(tag)));
const run = () => {
  if (!document.querySelector('[data-mc-dsl-map]')) return;
  import('@mapconductor/astro-sdk/client');
${providers}
  if (document.querySelector('script[type="${DSL_SCRIPT_TYPE}"]')) {
    import('@mapconductor/astro-sdk/dsl-client').then((m) => m.startMapScripts());
  }
};
run();
document.addEventListener('astro:page-load', run);
`;
}

export default function mapconductor(options: MapConductorOptions = {}): AstroIntegration {
  // Started now, while astro.config is being loaded: the module runner that can
  // load the packages' `dsl` entries (TypeScript sources) is closed by the time the hooks run.
  const detected: Promise<Detected> =
    options.mapViews && options.elements
      ? Promise.resolve({ mapViews: options.mapViews, elements: options.elements })
      : installedDslModules(process.cwd()).then((found) => ({
          mapViews: options.mapViews ?? found.mapViews,
          elements: options.elements ?? found.elements,
        }));
  const assets = new Assets();
  return {
    name: '@mapconductor/astro-sdk',
    hooks: {
      'astro:config:setup': async ({ config, updateConfig, injectScript }) => {
        const found = await detected;
        assets.base = config.base.endsWith('/') ? config.base : `${config.base}/`;
        assets.open(fileURLToPath(config.cacheDir));
        const plugin: MapConductorPluginOptions = {
          mapViews: found.mapViews,
          elements: found.elements,
          resolveAsset: (path, documentPath) => assets.resolve(path, documentPath),
        };
        await registerMarkdownPlugin(config.markdown.processor as MarkdownProcessorConfig | undefined, plugin, updateConfig);
        injectScript('page', loaderScript(found));
      },
      'astro:server:setup': ({ server }) => {
        server.middlewares.use(SW_PATH, async (_req, res) => {
          res.setHeader('Content-Type', 'text/javascript');
          res.end(await readFile(tileServiceWorkerFile()));
        });
        server.middlewares.use(`/${ASSET_DIR}/`, async (req, res, next) => {
          const file = assets.fileOf(`${ASSET_DIR}${decodeURIComponent((req.url ?? '').split('?')[0])}`);
          if (!file) return next();
          res.setHeader('Content-Type', CONTENT_TYPES[extname(file).toLowerCase()] ?? 'application/octet-stream');
          res.end(await readFile(file));
        });
      },
      'astro:build:done': async ({ dir }) => {
        const out = fileURLToPath(dir);
        await writeFile(join(out, SW_PATH.slice(1)), await readFile(tileServiceWorkerFile()));
        for (const served of await servedIn(out)) {
          const file = assets.fileOf(served);
          if (!file) {
            console.warn(`[@mapconductor/astro-sdk] /${served} is named by a page but its file is gone or changed`);
            continue;
          }
          await mkdir(dirname(join(out, served)), { recursive: true });
          await copyFile(file, join(out, served));
        }
      },
    },
  };
}
