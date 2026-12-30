/**
 * `@mapconductor/astro-pmtiles/dsl`: `PMTilesRasterLayer` in ```mapconductor
 * blocks (MAP_DSL.md), found through the `mapconductor.dsl` field of
 * package.json. Data only; Android's names. `url` is a file: an http(s) URL or
 * a path relative to the document.
 */
import type { DslModule } from '@mapconductor/astro-sdk/dsl';

export default {
  elements: {
    PMTilesRasterLayer: {
      tag: 'mc-pmtiles-raster-layer',
      client: '@mapconductor/astro-pmtiles/client',
      props: {
        id: 'string',
        url: 'asset',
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
