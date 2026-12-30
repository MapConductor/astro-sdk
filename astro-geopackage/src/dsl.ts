/**
 * `@mapconductor/astro-geopackage/dsl`: `GeoPackageRasterLayer` in ```mapconductor
 * blocks (MAP_DSL.md), found through the `mapconductor.dsl` field of
 * package.json. Data only. `url` is a file: an http(s) URL or a path relative
 * to the document. The feature tables are VectorTileLayer's (a style with a
 * `geopackage://` source).
 */
import type { DslModule } from '@mapconductor/astro-sdk/dsl';

export default {
  elements: {
    GeoPackageRasterLayer: {
      tag: 'mc-geopackage-raster-layer',
      client: '@mapconductor/astro-geopackage/client',
      props: {
        id: 'string',
        url: 'asset',
        table: 'string',
        tileSize: 'int',
        opacity: 'number',
        visible: 'bool',
        zIndex: 'int',
        // One line of Markdown, as an AttributionRule's (the attribution overlay draws HTML).
        attribution: 'inlineMarkdown',
      },
      required: [['url']],
      events: {},
      liveParams: false,
    },
  },
} satisfies DslModule;
