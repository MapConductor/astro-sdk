/**
 * `@mapconductor/astro-vectortile/dsl`: `VectorTileLayer` in ```mapconductor
 * blocks (MAP_DSL.md), found through the `mapconductor.dsl` field of
 * package.json. Data only.
 *
 * `style` is a style.json next to the document (or a URL). Its relative
 * references are resolved from its own folder by the build, so a style can
 * name a file beside it: `"url": "geopackage://./data.gpkg"`,
 * `"url": "pmtiles://./basemap.pmtiles"`.
 */
import type { DslModule } from '@mapconductor/astro-sdk/dsl';

export default {
  elements: {
    VectorTileLayer: {
      tag: 'mc-vector-tile-layer',
      client: '@mapconductor/astro-vectortile/client',
      props: {
        id: 'string',
        style: 'style',
        tileSize: 'int',
        opacity: 'number',
        visible: 'bool',
        zIndex: 'int',
        maxZoom: 'int',
        asBasemap: 'bool',
      },
      required: [['style']],
      // The feature of a geopackage:// source a map click hits (read by the element, after onMapClick).
      events: { onClick: 'feature' },
      liveParams: false,
    },
  },
} satisfies DslModule;
