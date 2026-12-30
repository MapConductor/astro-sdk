/**
 * `@mapconductor/astro-for-maplibre/dsl`: the map views of ```mapconductor
 * blocks (MAP_DSL.md). The astro-sdk integration finds this entry through the
 * `mapconductor.dsl` field of package.json.
 * Imports js-for-maplibre's `./state` entry only: no maplibre-gl at build time.
 */
import { MapLibreDesign } from '@mapconductor/js-for-maplibre/state';
import type { DslModule, MapViewDefinition } from '@mapconductor/astro-sdk/dsl';

/** `MapLibreDesign.OsmBrightJa` etc., as the map element's params carry them (the `MapLibreDesign` codec). */
const designs: Record<string, unknown> = {};
for (const [name, value] of Object.entries(MapLibreDesign)) {
  if (value instanceof MapLibreDesign) {
    designs[name] = { $mc: 'MapLibreDesign', v: { id: value.id, styleJsonURL: value.styleJsonURL, attributionRules: value.attributionRules } };
  }
}

const client = '@mapconductor/astro-for-maplibre/client';

export const mapLibreMapViews: MapViewDefinition[] = [
  { name: 'MapLibreMapView', tag: 'mc-maplibre-map-view', client, designs: { namespace: 'MapLibreDesign', values: designs } },
  { name: 'MapLibreMapView2D', tag: 'mc-maplibre-map-view-2d', client, designs: { namespace: 'MapLibreDesign', values: designs } },
];

export default { mapViews: mapLibreMapViews } satisfies DslModule;
