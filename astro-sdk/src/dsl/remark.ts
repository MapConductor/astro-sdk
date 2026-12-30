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
import {
  codeOf,
  compileBlock,
  escapeHtml,
  insertValues,
  sanitizeMarkdown,
  showsCode,
  valueText,
  type CompileOptions,
  type MarkdownParser,
  type MdNode,
} from '@mapconductor/js-map-dsl';
import { DSL_LANG, DSL_SCRIPT_TYPE } from './constants';

export { DSL_LANG, DSL_SCRIPT_TYPE };
export type { MdNode, MarkdownParser };

export type MapConductorPluginOptions = CompileOptions;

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

/** One ```mapconductor block -> the nodes that replace it: Custom Elements in HTML. */
export function buildMap(
  source: string,
  where: { path: string | undefined; fenceLine: number; index: number; meta?: string | null },
  options: MapConductorPluginOptions,
  markdown: MarkdownParser,
): MdNode[] {
  const block = compileBlock(
    source,
    { path: where.path, fenceLine: where.fenceLine, defaultMapId: `mc-map-${documentKey(where.path)}-${where.index}` },
    options,
  );
  const { ctx, mapId, mapView } = block;
  // `{{ path }}`: a span with the value now; the interpreter writes it again whenever it evaluates the map.
  const valueSpan = (path: string) => html(`<span data-mc-value="${attr(path)}">${escapeHtml(valueText(path, ctx))}</span>`);
  const markdownOf = (text: string) => insertValues(sanitizeMarkdown(markdown(text)), valueSpan);
  const out: MdNode[] = [
    html(
      `<div class="mapconductor-map" data-mc-dsl-map="${attr(mapId)}" ` +
        'style="position:relative;height:var(--mapconductor-map-height,400px)">' +
        `<${mapView.tag} data-mc-map id="${attr(mapId)}" params="${attr(JSON.stringify(block.mapParams))}" ` +
        'style="display:block;position:relative;overflow:hidden;width:100%;height:100%">' +
        '<div data-mc-canvas style="width:100%;height:100%"></div>',
    ),
  ];
  const emit = (items: typeof block.children) => {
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
  emit(block.children);
  out.push(html(`</${mapView.tag}>`));
  if (block.shipped) {
    // The bubbles' Markdown in templates (rendered and checked); the program says only which element has content.
    for (const bubble of block.bubbles) {
      out.push(html(`<template id="${attr(mapId)}-content-${bubble.nid}">`), ...markdownOf(bubble.content!.markdown), html('</template>'));
    }
    const payload = { mapId, program: block.shipped, elements: block.extensionElements };
    out.push(html(`<script type="${DSL_SCRIPT_TYPE}" data-mc-dsl-for="${attr(mapId)}">${scriptJson(payload)}</script>`));
  }
  out.push(html('</div>'));
  if (showsCode(where.meta)) out.push(codeOf(source));
  return out;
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
