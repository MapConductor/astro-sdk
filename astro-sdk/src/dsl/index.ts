/**
 * `@mapconductor/astro-sdk/dsl`: the map DSL of Markdown (MAP_DSL.md).
 * The integration registers the remark plugin; a provider package describes
 * its map views with `MapViewDefinition` (see astro-for-maplibre's `dsl` entry).
 */
export { parseMapDsl } from './parse';
export { remarkMapConductor, satteriMapConductor, buildMap, DSL_LANG, DSL_SCRIPT_TYPE, type MapConductorPluginOptions } from './remark';
export { checkProgram, renderChildren, renderMapView, initVars, mapViewOf, isInteractive } from './evaluate';
export { inlineMarkdownToHtml, isAllowedUrl } from './markdown';
export { MapDslError, type Program } from './ast';
export type { DslModule, ElementDef, EventArg, MapViewDefinition, ValueType } from './schema';
