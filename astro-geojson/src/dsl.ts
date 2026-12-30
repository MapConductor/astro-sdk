/**
 * `@mapconductor/astro-geojson/dsl`: `GeoJSONLayer` in ```mapconductor blocks
 * (MAP_DSL.md). The astro-sdk integration finds it through the
 * `mapconductor.dsl` field of package.json. Data only.
 *
 * ```
 * GeoJSONLayer {
 *     source = "./dubai.geojson"
 *     fillColor = "#3bb2d07f"
 * }
 * ```
 *
 * The names are Android's GeoJSONLayer / GeoJSONLayerState, except `source`:
 * Android takes parsed `features`; a document names its file (next to it, or a
 * URL), which the element fetches and parses.
 */
import type { DslModule } from '@mapconductor/astro-sdk/dsl';

export default {
  elements: {
    GeoJSONLayer: {
      tag: 'mc-geojson-layer',
      client: '@mapconductor/astro-geojson/client',
      props: {
        id: 'string',
        source: 'asset',
        tileSize: 'int',
        opacity: 'number',
        strokeColor: 'argb',
        fillColor: 'argb',
        strokeWidth: 'number',
        pointRadius: 'number',
        visible: 'bool',
        minZoom: 'int',
        maxZoom: 'int',
      },
      required: [['source']],
      // GeoJSONLayerState's onClick: the interpreter hit-tests map clicks (processMapClick).
      events: { onClick: 'feature' },
      // The element reads its params once: a change replaces it.
      liveParams: false,
    },
  },
} satisfies DslModule;
