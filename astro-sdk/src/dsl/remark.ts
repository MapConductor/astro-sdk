/**
 * Turns ```mapconductor blocks into maps, at build time. The integration
 * registers it with the page's Markdown processor: Sätteri (Astro's default,
 * `satteriMapConductor`) or unified/remark (`@astrojs/markdown-remark`,
 * `remarkMapConductor`).
 *
 * A block becomes the same `<mc-*>` elements the `.astro` components write,
 * evaluated once with the vars' initial values. The Markdown of each
 * InfoBubble stays Markdown in the page's tree, so the page's own Markdown
 * processing (GFM, images relative to the document, ...) applies to it too.
 * A block with vars or events also carries its syntax tree and every bubble's
 * content (as a <template>) for the interpreter in the browser.
 */
import { relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { MapDslError, type ChildStmt, type ElementNode, type Pos, type Program } from './ast';
import { DSL_LANG, DSL_SCRIPT_TYPE } from './constants';
import { checkProgram, forEachCtorFile, initVars, isInteractive, mapViewOf, renderChildren, renderMapView, valueRefs, valueText, type EvalContext } from './evaluate';
import { HtmlBalancer, readTag } from './html';
import { escapeHtml, isAllowedUrl } from './markdown';
import { parseMapDsl } from './parse';
import { ELEMENTS, type ElementDef, type MapViewDefinition } from './schema';

export { DSL_LANG, DSL_SCRIPT_TYPE };

// Minimal mdast shapes (no dependency on @types/mdast).
export interface MdNode {
  type: string;
  value?: string;
  lang?: string | null;
  meta?: string | null;
  url?: string;
  alt?: string | null;
  children?: MdNode[];
  title?: string | null;
  data?: { hProperties?: Record<string, string> };
  position?: { start: { line: number; column: number } };
}

/** Markdown text -> mdast nodes, with the page's Markdown features. */
export type MarkdownParser = (markdown: string) => MdNode[];

export interface MapConductorPluginOptions {
  mapViews: readonly MapViewDefinition[];
  /** The extensions' elements (`DslModule.elements`). */
  elements?: Record<string, ElementDef>;
  /**
   * An `asset` value -> the URL the element gets: the integration serves a
   * file next to the document. Throws when there is no such file.
   */
  resolveAsset?: (path: string, documentPath: string | undefined, kind: 'file' | 'style') => string;
  /** The site's `PUBLIC_` environment variables, for the map views' `envParams`. */
  env?: Record<string, string>;
}

const attr = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const html = (value: string): MdNode => ({ type: 'html', value });

function hash(text: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(36);
}

/** A key of the document for the ids of its maps. */
function documentKey(path: string | undefined): string {
  return hash(path ? relative(process.cwd(), path) : '');
}

const LINE_SEPARATOR = String.fromCharCode(0x2028);
const PARAGRAPH_SEPARATOR = String.fromCharCode(0x2029);

/** JSON that is safe inside a <script> element. */
function scriptJson(value: unknown): string {
  return JSON.stringify(value)
    .replace(/</g, '\\u003c')
    .split(LINE_SEPARATOR).join('\\u2028')
    .split(PARAGRAPH_SEPARATOR).join('\\u2029');
}

/**
 * A raw `<img>` with a relative `src`, as a Markdown image: the page's Markdown
 * processing resolves it from the document (and optimizes it), as it does
 * `![](./x.png)`. Its other attributes go with it as properties.
 */
function relativeImage(value: string): MdNode | null {
  const trimmed = value.trim();
  if (!/^<img\b/i.test(trimmed)) return null;
  const tag = readTag(trimmed, 0);
  if (!tag || tag.length !== trimmed.length) return null;
  const src = tag.attributes.find(([n]) => n === 'src')?.[1];
  if (!src || /^([a-zA-Z][a-zA-Z0-9+.-]*:|\/\/|\/|#)/.test(src)) return null;
  const safe = new HtmlBalancer().sanitize(trimmed);
  const props: Record<string, string> = {};
  for (const m of safe.matchAll(/ ([a-z-]+)(?:="([^"]*)")?/g)) {
    if (m[1] !== 'src') props[m[1]] = (m[2] ?? '').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
  }
  const { alt, title, ...rest } = props;
  return { type: 'image', url: src, alt: alt ?? '', title: title ?? null, data: { hProperties: rest } };
}

/**
 * A bubble's Markdown, with the HTML GitHub shows (`./html.ts`): other tags
 * and attributes go, and a link or an image keeps its URL only if it is
 * http(s), mailto or relative.
 */
export function sanitizeMarkdown(nodes: MdNode[]): MdNode[] {
  const balancer = new HtmlBalancer();
  const out = sanitizeNodes(nodes, balancer);
  const rest = balancer.finish();
  if (rest) out.push(html(rest));
  return out;
}

function sanitizeNodes(nodes: MdNode[], balancer: HtmlBalancer): MdNode[] {
  const out: MdNode[] = [];
  for (const node of nodes) {
    const { position: _position, ...plain } = node;
    if (plain.type === 'html') {
      const image = relativeImage(plain.value ?? '');
      if (image) out.push(image);
      else out.push(html(balancer.sanitize(plain.value ?? '')));
      continue;
    }
    if ((plain.type === 'link' || plain.type === 'definition') && plain.url !== undefined && !isAllowedUrl(plain.url)) {
      if (plain.children) out.push(...sanitizeNodes(plain.children, balancer));
      continue;
    }
    if (plain.type === 'image' && plain.url !== undefined && !isAllowedUrl(plain.url)) {
      out.push({ type: 'text', value: plain.alt ?? '' });
      continue;
    }
    if (plain.children) plain.children = sanitizeNodes(plain.children, balancer);
    out.push(plain);
  }
  return out;
}

/**
 * `{{ path }}` in the text of a bubble -> `<span data-mc-value="path">` with
 * the value now; the interpreter writes the value again whenever it evaluates
 * the map. Only in text: code (`{{ x }}` in backticks) stays as written.
 */
export function insertValues(nodes: MdNode[], ctx: EvalContext): MdNode[] {
  const out: MdNode[] = [];
  for (const node of nodes) {
    if (node.type === 'text' && node.value) {
      let at = 0;
      for (const ref of valueRefs(node.value)) {
        if (!ref.path) continue;
        if (ref.start > at) out.push({ type: 'text', value: node.value.slice(at, ref.start) });
        out.push(html(`<span data-mc-value="${attr(ref.path)}">${escapeHtml(valueText(ref.path, ctx))}</span>`));
        at = ref.end;
      }
      out.push(at === 0 ? node : { type: 'text', value: node.value.slice(at) });
      continue;
    }
    out.push(node.children ? { ...node, children: insertValues(node.children, ctx) } : node);
  }
  return out.filter((n) => n.type !== 'text' || n.value !== '');
}

function forEachElement(stmts: ChildStmt[], fn: (node: ElementNode) => void): void {
  for (const s of stmts) {
    if (s.t === 'if') {
      forEachElement(s.then, fn);
      forEachElement(s.else ?? [], fn);
    } else {
      fn(s);
      forEachElement(s.children, fn);
    }
  }
}

function bubbleNodes(program: Program): ElementNode[] {
  const out: ElementNode[] = [];
  const walk = (stmts: ChildStmt[]) => {
    for (const s of stmts) {
      if (s.t === 'if') {
        walk(s.then);
        walk(s.else ?? []);
      } else {
        if (s.content) out.push(s);
        walk(s.children);
      }
    }
  };
  walk(program.root.children);
  return out;
}

/** Where `e` is in the Markdown file: the block's first line is the line after the fence. */
function located(e: unknown, fenceLine: number, path: string | undefined): Error {
  if (!(e instanceof MapDslError)) return e as Error;
  const where = e.pos ? `:${fenceLine + e.pos.line}:${e.pos.column}` : '';
  const message = e.message.replace(/ \(line \d+, column \d+\)$/, '');
  const error = new Error(`${path ?? 'Markdown'}${where}: ${message}`);
  error.name = 'MapConductorDslError';
  return error;
}

/** One ```mapconductor block -> the nodes that replace it. */
export function buildMap(
  source: string,
  where: { path: string | undefined; fenceLine: number; index: number; meta?: string | null },
  options: MapConductorPluginOptions,
  markdown: MarkdownParser,
): MdNode[] {
  let program: Program;
  let mapView: MapViewDefinition;
  const elements = { ...ELEMENTS, ...options.elements };
  const resolvedAssets = new Map<string, string>();
  const resolveAsset = (path: string, pos: Pos, kind: 'file' | 'style') => {
    const key = `${kind}\u0000${path}`;
    let url = resolvedAssets.get(key);
    if (url === undefined) {
      try {
        url = options.resolveAsset ? options.resolveAsset(path, where.path, kind) : path;
      } catch (e) {
        throw new MapDslError(e instanceof Error ? e.message : String(e), pos);
      }
      resolvedAssets.set(key, url);
    }
    return url;
  };
  const ctx: EvalContext = { mapId: '', mapView: null, vars: new Map(), elements, resolveAsset };
  let map: ReturnType<typeof renderMapView>;
  let children: ReturnType<typeof renderChildren>;
  try {
    program = parseMapDsl(source);
    mapView = mapViewOf(program, options.mapViews);
    checkProgram(program, mapView, { elements, resolveAsset });
    ctx.mapView = mapView;
    ctx.mapId = `mc-map-${documentKey(where.path)}-${where.index}`;
    initVars(program, ctx);
    map = renderMapView(program, ctx);
    if (map.id) ctx.mapId = map.id;
    for (const [param, name] of Object.entries(mapView.envParams ?? {})) {
      const value = options.env?.[name];
      if (value && map.params[param] === undefined) map.params[param] = value;
    }
    children = renderChildren(program, ctx);
  } catch (e) {
    throw located(e, where.fenceLine, where.path);
  }
  const markdownOf = (text: string) => insertValues(sanitizeMarkdown(markdown(text)), ctx);
  const mapId = ctx.mapId;
  const out: MdNode[] = [
    html(
      `<div class="mapconductor-map" data-mc-dsl-map="${attr(mapId)}" ` +
        'style="position:relative;height:var(--mapconductor-map-height,400px)">' +
        `<${mapView.tag} data-mc-map id="${attr(mapId)}" params="${attr(JSON.stringify(map.params))}" ` +
        'style="display:block;position:relative;overflow:hidden;width:100%;height:100%">' +
        '<div data-mc-canvas style="width:100%;height:100%"></div>',
    ),
  ];
  const emit = (items: typeof children) => {
    for (const child of items) {
      const open =
        `<${child.tag} id="${attr(child.key)}" data-mc-dsl-key data-mc-dsl-nid="${child.nid}"${child.mapScope ? ' data-mc-map' : ''} ` +
        `params="${attr(JSON.stringify(child.params))}"`;
      if (child.markdown !== null) {
        out.push(
          html(`${open} style="display:block;position:absolute;left:0;top:0;visibility:hidden"><div class="mc-info-bubble">`),
          ...markdownOf(child.markdown),
          html(`</div></${child.tag}>`),
        );
      } else if (child.children.length || child.mapScope) {
        // A group: its elements are inside it (display:contents, as its component writes).
        out.push(html(`${open} style="display:contents">`));
        emit(child.children);
        out.push(html(`</${child.tag}>`));
      } else {
        out.push(html(`${open} hidden></${child.tag}>`));
      }
    }
  };
  emit(children);
  out.push(html(`</${mapView.tag}>`));
  if (isInteractive(program)) {
    for (const bubble of bubbleNodes(program)) {
      out.push(html(`<template id="${attr(mapId)}-content-${bubble.nid}">`), ...markdownOf(bubble.content!.markdown), html('</template>'));
    }
    // The bubbles' Markdown is in the templates above (rendered and checked);
    // the browser needs only to know which element has content.
    const shipped = JSON.parse(JSON.stringify(program), (key, value) =>
      key === 'content' && value ? { t: 'content', markdown: '', pos: value.pos } : value,
    ) as Program;
    // Files as the build serves them; the extensions' elements the block uses (data only).
    const used: Record<string, ElementDef> = {};
    forEachElement(shipped.root.children, (node) => {
      const def = elements[node.name];
      if (!(node.name in ELEMENTS)) used[node.name] = def;
      for (const prop of node.props) {
        const type = def.props[prop.name];
        if ((type === 'asset' || type === 'style') && prop.value.t === 'str') {
          prop.value.v = resolvedAssets.get(`${type === 'style' ? 'style' : 'file'}\u0000${prop.value.v}`) ?? prop.value.v;
        }
      }
    });
    forEachCtorFile(shipped.root, (arg, type) => {
      if (arg.t === 'str') arg.v = resolvedAssets.get(`${type === 'style' ? 'style' : 'file'}\u0000${arg.v}`) ?? arg.v;
    });
    const payload = { mapId, program: shipped, elements: used };
    out.push(html(`<script type="${DSL_SCRIPT_TYPE}" data-mc-dsl-for="${attr(mapId)}">${scriptJson(payload)}</script>`));
  }
  out.push(html('</div>'));
  if (showsCode(where.meta)) out.push(codeOf(source));
  return out;
}

/** ```mapconductor show-code: the block is also shown as code, below its map. */
const showsCode = (meta: string | null | undefined) => (meta ?? '').split(/\s+/).includes('show-code');

/** The block as it is written in Markdown, as a code block of the page (highlighted as the page's code). */
function codeOf(source: string): MdNode {
  const body = source.replace(/\n+$/, '');
  const longest = Math.max(2, ...(body.match(/`{3,}/g) ?? []).map((f) => f.length));
  const fence = '`'.repeat(longest + 1);
  return { type: 'code', lang: 'markdown', meta: null, value: `${fence}${DSL_LANG}\n${body}\n${fence}` };
}

// ------------------------------------------------------------------ Sätteri

interface SatteriContext {
  readonly fileURL: URL | undefined;
  readonly data: Record<string, unknown>;
  replaceNode(node: unknown, content: unknown[]): void;
}

const INDEX_KEY = 'mapconductorMapIndex';

/** Astro's default Markdown processor (`markdown.processor = satteri()`). */
export function satteriMapConductor(options: MapConductorPluginOptions, markdown: MarkdownParser) {
  return {
    name: 'mapconductor',
    options: { position: true },
    before(_root: unknown, ctx: SatteriContext) {
      ctx.data[INDEX_KEY] = 0;
    },
    code(node: MdNode, ctx: SatteriContext) {
      if (node.lang !== DSL_LANG) return;
      const index = (ctx.data[INDEX_KEY] as number | undefined) ?? 0;
      ctx.data[INDEX_KEY] = index + 1;
      const path = ctx.fileURL ? fileURLToPath(ctx.fileURL) : undefined;
      const where = { path, fenceLine: node.position?.start.line ?? 0, index, meta: node.meta };
      ctx.replaceNode(node, buildMap(node.value ?? '', where, options, markdown));
    },
  };
}

// ------------------------------------------------------------------ remark

interface RemarkProcessor {
  parse(text: string): MdNode;
}

/** unified/remark (`@astrojs/markdown-remark` as `markdown.processor`). */
export function remarkMapConductor(this: RemarkProcessor, options: MapConductorPluginOptions) {
  // eslint-disable-next-line @typescript-eslint/no-this-alias
  const processor = this;
  const markdown: MarkdownParser = (text) => processor.parse(text).children ?? [];
  return (tree: MdNode, file: { path?: string }) => {
    let index = 0;
    const walk = (parent: MdNode) => {
      const kids = parent.children;
      if (!kids) return;
      for (let i = 0; i < kids.length; i++) {
        const node = kids[i];
        if (node.type === 'code' && node.lang === DSL_LANG) {
          const where = { path: file.path, fenceLine: node.position?.start.line ?? 0, index: index++, meta: node.meta };
          const replacement = buildMap(node.value ?? '', where, options, markdown);
          kids.splice(i, 1, ...replacement);
          i += replacement.length - 1;
        } else {
          walk(node);
        }
      }
    };
    walk(tree);
  };
}
