/**
 * `@mapconductor/astro-for-leaflet/dsl`: the map view of ```mapconductor
 * blocks (MAP_DSL.md). The astro-sdk integration finds this entry through the
 * `mapconductor.dsl` field of package.json.
 * Loaded by Node as it is (no relative imports, no js-for-leaflet: Leaflet
 * touches `window` at import), so the designs are written out: the ids of
 * js-for-leaflet's constants, as design.ts's codec sends them.
 */
import type { DslModule, MapViewDefinition } from '@mapconductor/astro-sdk/dsl';

/** `LeafletDesign.OpenStreetMap` etc., as the map element's params carry them (the `LeafletDesign` codec). */
const designs: Record<string, unknown> = {
  OpenStreetMap: { $mc: 'LeafletDesign', v: { id: 'openstreetmap' } },
  None: { $mc: 'LeafletDesign', v: { id: 'none' } },
};

const client = '@mapconductor/astro-for-leaflet/client';

export const leafletMapViews: MapViewDefinition[] = [
  { name: 'LeafletMapView', tag: 'mc-leaflet-map-view', client, designs: { namespace: 'LeafletDesign', values: designs } },
];

export default { mapViews: leafletMapViews } satisfies DslModule;
