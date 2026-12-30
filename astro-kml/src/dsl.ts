/**
 * `@mapconductor/astro-kml/dsl`: `KMLLayer` in ```mapconductor blocks
 * (MAP_DSL.md), found through the `mapconductor.dsl` field of package.json.
 * Data only. As GeoJSONLayer: Android's names, except `source` (the file).
 */
import type { DslModule } from '@mapconductor/astro-sdk/dsl';

export default {
  elements: {
    KMLLayer: {
      tag: 'mc-kml-layer',
      client: '@mapconductor/astro-kml/client',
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
      // KMLLayerState's onClick: the interpreter hit-tests map clicks (processMapClick).
      events: { onClick: 'feature' },
      liveParams: false,
    },
  },
} satisfies DslModule;
