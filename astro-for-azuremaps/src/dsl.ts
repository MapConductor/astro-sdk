/**
 * `@mapconductor/astro-for-azuremaps/dsl`: the map views of ```mapconductor
 * blocks (MAP_DSL.md). The astro-sdk integration finds this entry through the
 * `mapconductor.dsl` field of package.json.
 * js-for-azuremaps has no `./state` entry (its main entry needs a browser), so
 * the designs are listed here: js-for-azuremaps' AzureMapsDesign constants.
 * Loaded by Node as it is (no relative imports): the encoding is design.ts's codec.
 */
import type { DslModule, MapViewDefinition } from '@mapconductor/astro-sdk/dsl';

/** Constant name -> id (the id is also the Azure Maps style name). */
const DESIGN_IDS: Record<string, string> = {
  Road: 'road',
  RoadShadedRelief: 'road_shaded_relief',
  Blank: 'blank',
  BlankAccessible: 'blank_accessible',
  Satellite: 'satellite',
  SatelliteRoadLabels: 'satellite_road_labels',
  GrayscaleDark: 'grayscale_dark',
  GrayscaleLight: 'grayscale_light',
  Night: 'night',
  HighContrastDark: 'high_contrast_dark',
  HighContrastLight: 'high_contrast_light',
};

/** `AzureMapsDesign.Road` etc., as the map element's params carry them (the `AzureMapsDesign` codec). */
const designs: Record<string, unknown> = {};
for (const [name, id] of Object.entries(DESIGN_IDS)) {
  designs[name] = { $mc: 'AzureMapsDesign', v: { id, style: id, attributionRules: [] } };
}

const client = '@mapconductor/astro-for-azuremaps/client';
/** The subscription key is not written in the Markdown: the build reads it from the site's environment. */
const envParams = { subscriptionKey: 'PUBLIC_AZURE_MAPS_SUBSCRIPTION_KEY' };

export const azureMapsMapViews: MapViewDefinition[] = [
  { name: 'AzureMapsMapView', tag: 'mc-azuremaps-map-view', client, designs: { namespace: 'AzureMapsDesign', values: designs }, envParams },
];

export default { mapViews: azureMapsMapViews } satisfies DslModule;
