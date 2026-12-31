/**
 * `@mapconductor/astro-for-cesium/dsl`: the map views of ```mapconductor
 * blocks (MAP_DSL.md). The astro-sdk integration finds this entry through the
 * `mapconductor.dsl` field of package.json.
 * js-for-cesium has no `./state` entry (its designs hold Cesium imagery
 * providers), so the designs are listed here: js-for-cesium's CesiumDesign constants.
 * Loaded by Node as it is (no relative imports): the encoding is design.ts's codec.
 */
import type { DslModule, MapViewDefinition } from '@mapconductor/astro-sdk/dsl';

/** Constant name -> id. */
const DESIGN_IDS: Record<string, string> = {
  Default: 'openstreetmap',
  None: 'none',
};

/** `CesiumDesign.Default` etc., as the map element's params carry them (the `CesiumDesign` codec). */
const designs: Record<string, unknown> = {};
for (const [name, id] of Object.entries(DESIGN_IDS)) {
  designs[name] = { $mc: 'CesiumDesign', v: { id } };
}

const client = '@mapconductor/astro-for-cesium/client';

export const cesiumMapViews: MapViewDefinition[] = [
  { name: 'CesiumMapView', tag: 'mc-cesium-map-view', client, designs: { namespace: 'CesiumDesign', values: designs } },
];

export default { mapViews: cesiumMapViews } satisfies DslModule;
