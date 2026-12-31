/**
 * `@mapconductor/astro-for-here/dsl`: the map view of ```mapconductor
 * blocks (MAP_DSL.md). The astro-sdk integration finds this entry through the
 * `mapconductor.dsl` field of package.json.
 * Imports js-for-here's `./state` entry only (js-sdk-core and nothing else).
 * Loaded by Node as it is (no relative imports): the encoding is design.ts's codec.
 */
import { HereMapDesign } from '@mapconductor/js-for-here/state';
import type { DslModule, MapViewDefinition } from '@mapconductor/astro-sdk/dsl';

/** `HereMapDesign.NormalDay` etc., as the map element's params carry them (the `HereMapDesign` codec). */
const designs: Record<string, unknown> = {};
for (const [name, value] of Object.entries(HereMapDesign)) {
  if (value instanceof HereMapDesign) {
    designs[name] = { $mc: 'HereMapDesign', v: { id: value.id, attributionRules: value.attributionRules } };
  }
}

const client = '@mapconductor/astro-for-here/client';
/** The API key is not written in the Markdown: the build reads it from the site's environment. */
const envParams = { apiKey: 'PUBLIC_HERE_API_KEY' };

export const hereMapViews: MapViewDefinition[] = [
  { name: 'HereMapView', tag: 'mc-here-map-view', client, designs: { namespace: 'HereMapDesign', values: designs }, envParams },
];

export default { mapViews: hereMapViews } satisfies DslModule;
