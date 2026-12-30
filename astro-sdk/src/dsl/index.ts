/**
 * `@mapconductor/astro-sdk/dsl`: the map DSL of Markdown (MAP_DSL.md).
 * The language itself is `@mapconductor/js-map-dsl` (shared with
 * docusaurus-sdk); this adds Astro's remark / Sätteri plugin, which writes a
 * block as Custom Elements. A provider package describes its map views with
 * `MapViewDefinition` (see astro-for-maplibre's `dsl` entry).
 */
export { parseMapDsl, checkProgram, renderChildren, renderMapView, initVars, mapViewOf, isInteractive, inlineMarkdownToHtml, isAllowedUrl, MapDslError, type Program } from '@mapconductor/js-map-dsl';
export type { DslModule, ElementDef, EventArg, MapViewDefinition, ValueType } from '@mapconductor/js-map-dsl';
export { remarkMapConductor, satteriMapConductor, buildMap, DSL_LANG, DSL_SCRIPT_TYPE, type MapConductorPluginOptions } from './remark';
