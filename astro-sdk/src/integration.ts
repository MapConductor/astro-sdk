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
import { readFile, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import type { AstroIntegration } from 'astro';
import { remarkMapConductor, satteriMapConductor, type MdNode } from './dsl/remark';
import { DSL_SCRIPT_TYPE } from './dsl/constants';
import type { MapViewDefinition } from './dsl/schema';

const SW_PATH = '/tile-sw.js';

/** Provider packages whose `dsl` entry describes their map views. */
const PROVIDER_DSL_MODULES = ['@mapconductor/astro-for-maplibre/dsl'];

function tileServiceWorkerFile(): string {
  const require = createRequire(import.meta.url);
  return join(dirname(require.resolve('@mapconductor/js-sdk-core')), 'tile-sw.js');
}

export interface MapConductorOptions {
  /** The map views ```mapconductor blocks can use. Default: those of the provider packages installed. */
  mapViews?: MapViewDefinition[];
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
  mapViews: MapViewDefinition[],
  updateConfig: (config: object) => unknown,
): Promise<void> {
  if (processor?.name === 'satteri' && processor.options) {
    const satteri = await loadSatteri();
    const features = { gfm: true, smartPunctuation: true, ...processor.options.features };
    const markdown = (text: string) => satteri.markdownToMdast(text, { features, position: false }).children ?? [];
    // The processor reads its options when it renders, so adding the plugin here is enough.
    processor.options.mdastPlugins = [...(processor.options.mdastPlugins ?? []), satteriMapConductor({ mapViews }, markdown)];
    return;
  }
  updateConfig({ markdown: { remarkPlugins: [[remarkMapConductor, { mapViews }]] } });
}

async function installedMapViews(): Promise<MapViewDefinition[]> {
  const found: MapViewDefinition[] = [];
  for (const id of PROVIDER_DSL_MODULES) {
    try {
      const mod = (await import(/* @vite-ignore */ id)) as { default?: MapViewDefinition[] };
      found.push(...(mod.default ?? []));
    } catch (e) {
      const code = (e as { code?: string }).code;
      const missing = code === 'ERR_MODULE_NOT_FOUND' || code === 'MODULE_NOT_FOUND' || /Cannot find (module|package)/.test(String(e));
      // Not installed is fine; a package that is installed and fails to load is worth saying.
      if (!missing) console.warn(`[@mapconductor/astro-sdk] ${id} could not be loaded:`, e);
    }
  }
  return found;
}

/**
 * The page script: on a page with a ```mapconductor map, loads the elements,
 * the provider's map element and (for a map with vars or events) the
 * interpreter. Other pages load nothing more.
 */
function loaderScript(mapViews: readonly MapViewDefinition[]): string {
  const providers = mapViews
    .map((m) => `  if (document.querySelector(${JSON.stringify(m.tag)})) import(${JSON.stringify(m.client)});`)
    .join('\n');
  return `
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
  // load the provider packages (TypeScript sources) is closed by the time the hooks run.
  const detected = options.mapViews ? Promise.resolve(options.mapViews) : installedMapViews();
  return {
    name: '@mapconductor/astro-sdk',
    hooks: {
      'astro:config:setup': async ({ config, updateConfig, injectScript }) => {
        const mapViews = await detected;
        await registerMarkdownPlugin(config.markdown.processor as MarkdownProcessorConfig | undefined, mapViews, updateConfig);
        injectScript('page', loaderScript(mapViews));
      },
      'astro:server:setup': ({ server }) => {
        server.middlewares.use(SW_PATH, async (_req, res) => {
          res.setHeader('Content-Type', 'text/javascript');
          res.end(await readFile(tileServiceWorkerFile()));
        });
      },
      'astro:build:done': async ({ dir }) => {
        await writeFile(join(fileURLToPath(dir), SW_PATH.slice(1)), await readFile(tileServiceWorkerFile()));
      },
    },
  };
}
