/**
 * `@mapconductor/astro-for-mapbox/dsl`: the map views of ```mapconductor
 * blocks (MAP_DSL.md). The astro-sdk integration finds this entry through the
 * `mapconductor.dsl` field of package.json.
 * Imports js-for-mapbox's `./state` entry only: no mapbox-gl at build time.
 * Loaded by Node as it is (no relative imports): the encoding is design.ts's codec.
 */
import { MapboxDesign } from '@mapconductor/js-for-mapbox/state';
import type { DslModule, MapViewDefinition } from '@mapconductor/astro-sdk/dsl';

/** `MapboxMapDesign.Streets` etc., as the map element's params carry them (the `MapboxDesign` codec). */
const designs: Record<string, unknown> = {};
for (const [name, value] of Object.entries(MapboxDesign)) {
  if (value instanceof MapboxDesign) {
    designs[name] = { $mc: 'MapboxDesign', v: { id: value.id, styleJsonURL: value.styleJsonURL, attributionRules: value.attributionRules } };
  }
}

const client = '@mapconductor/astro-for-mapbox/client';
/** The access token is not written in the Markdown: the build reads it from the site's environment. */
const envParams = { accessToken: 'PUBLIC_MAPBOX_ACCESS_TOKEN' };

export const mapboxMapViews: MapViewDefinition[] = [
  { name: 'MapboxMapView', tag: 'mc-mapbox-map-view', client, designs: { namespace: 'MapboxMapDesign', values: designs }, envParams },
  { name: 'MapboxMapView2D', tag: 'mc-mapbox-map-view-2d', client, designs: { namespace: 'MapboxMapDesign', values: designs }, envParams },
];

export default { mapViews: mapboxMapViews } satisfies DslModule;
