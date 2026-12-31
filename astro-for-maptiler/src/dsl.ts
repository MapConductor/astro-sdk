/**
 * `@mapconductor/astro-for-maptiler/dsl`: the map views of ```mapconductor
 * blocks (MAP_DSL.md). The astro-sdk integration finds this entry through the
 * `mapconductor.dsl` field of package.json.
 * Imports js-for-maptiler's `./state` entry only: no maplibre-gl at build time.
 * Loaded by Node as it is (no relative imports): the encoding is design.ts's codec.
 */
import { MapTilerDesign } from '@mapconductor/js-for-maptiler/state';
import type { DslModule, MapViewDefinition } from '@mapconductor/astro-sdk/dsl';

/** `MapTilerDesign.Streets` etc., as the map element's params carry them (the `MapTilerDesign` codec). */
const designs: Record<string, unknown> = {};
for (const [name, value] of Object.entries(MapTilerDesign)) {
  if (value instanceof MapTilerDesign) {
    designs[name] = {
      $mc: 'MapTilerDesign',
      v: { id: value.id, styleId: value.styleId, attributionRules: value.attributionRules, style: value.style },
    };
  }
}

const client = '@mapconductor/astro-for-maptiler/client';
/** The API key is not written in the Markdown: the build reads it from the site's environment. */
const envParams = { apiKey: 'PUBLIC_MAPTILER_API_KEY' };

export const mapTilerMapViews: MapViewDefinition[] = [
  { name: 'MapTilerMapView', tag: 'mc-maptiler-map-view', client, designs: { namespace: 'MapTilerDesign', values: designs }, envParams },
  { name: 'MapTilerMapView2D', tag: 'mc-maptiler-map-view-2d', client, designs: { namespace: 'MapTilerDesign', values: designs }, envParams },
];

export default { mapViews: mapTilerMapViews } satisfies DslModule;
