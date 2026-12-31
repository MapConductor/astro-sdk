/**
 * `@mapconductor/astro-for-deckgl/dsl`: the map view of ```mapconductor
 * blocks (MAP_DSL.md). The astro-sdk integration finds this entry through the
 * `mapconductor.dsl` field of package.json.
 * Imports js-for-deckgl's `./state` entry only: no deck.gl at build time.
 * Loaded by Node as it is (no relative imports): the encoding is design.ts's codec.
 */
import { DeckGLDesign } from '@mapconductor/js-for-deckgl/state';
import type { DslModule, MapViewDefinition } from '@mapconductor/astro-sdk/dsl';

/** `DeckGLDesign.Standard` etc., as the map element's params carry them (the `DeckGLDesign` codec). */
const designs: Record<string, unknown> = {};
for (const [name, value] of Object.entries(DeckGLDesign)) {
  if (value instanceof DeckGLDesign) {
    designs[name] = {
      $mc: 'DeckGLDesign',
      v: {
        id: value.id,
        tileUrl: value.tileUrl,
        tileSize: value.tileSize,
        minZoom: value.minZoom,
        maxZoom: value.maxZoom,
        backgroundColor: value.backgroundColor,
        attributionRules: value.attributionRules,
      },
    };
  }
}

const client = '@mapconductor/astro-for-deckgl/client';

export const deckGLMapViews: MapViewDefinition[] = [
  { name: 'DeckGLMapView', tag: 'mc-deckgl-map-view', client, designs: { namespace: 'DeckGLDesign', values: designs } },
];

export default { mapViews: deckGLMapViews } satisfies DslModule;
