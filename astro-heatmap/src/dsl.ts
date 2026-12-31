/**
 * `@mapconductor/astro-heatmap/dsl`: `HeatmapOverlay { HeatmapPoint { … } }` and
 * `HeatmapOverlay { HeatmapPoints { states = […] } }` in
 * ```mapconductor blocks (MAP_DSL.md), found through the `mapconductor.dsl`
 * field of package.json. Data only; Android's names.
 */
import type { DslModule } from '@mapconductor/astro-sdk/dsl';

const client = '@mapconductor/astro-heatmap/client';

export default {
  elements: {
    HeatmapOverlay: {
      tag: 'mc-heatmap-overlay',
      client,
      props: { id: 'string', radiusPx: 'int', opacity: 'number', maxIntensity: 'number', tileSize: 'int' },
      required: [],
      events: {},
      liveParams: false,
      children: ['HeatmapPoint', 'HeatmapPoints'],
    },
    HeatmapPoint: {
      tag: 'mc-heatmap-point',
      client,
      props: { id: 'string', position: 'geo', weight: 'number' },
      required: [['position']],
      events: {},
      liveParams: false,
    },
    // Android's HeatmapPoints(states): many points in one element.
    HeatmapPoints: {
      tag: 'mc-heatmap-points',
      client,
      props: { id: 'string', states: 'heatmapPointStates' },
      required: [['states']],
      events: {},
      liveParams: false,
    },
  },
} satisfies DslModule;
