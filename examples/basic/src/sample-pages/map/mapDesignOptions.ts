// The Vue / React examples' providers/designOptions/maplibreDesignOptions.ts,
// as the names of MapLibreDesign's built-in designs: the frontmatter resolves
// them with `@mapconductor/astro-for-maplibre` (the <option>s), the script with
// `@mapconductor/astro-for-maplibre/client` (the design a choice applies).
// Only MapLibre has an Astro map so far; listed for `maplibre` and `maplibre-3d`.
export const MAPLIBRE_DESIGNS = [
  'DemoTiles',
  'MapTilerBasicEn',
  'MapTilerBasicJa',
  'MapTilerTonerEn',
  'MapTilerTonerJa',
  'OsmBright',
  'OsmBrightEn',
  'OsmBrightJa',
  'OpenMapTiles',
] as const;

export type MapLibreDesignName = (typeof MAPLIBRE_DESIGNS)[number];
