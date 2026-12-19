/**
 * The Vue / React examples' `showBasemap`, for the one provider this example
 * has: blanks the map's own basemap, or restores it. Imported by page scripts
 * only (vector-tile / pmtiles / style-adjustments).
 */
import { VectorStyleSupportKey } from '@mapconductor/js-sdk-core';
import { MapLibreDesign } from '@mapconductor/astro-for-maplibre/client';
import type { AnyMapViewState } from '../../lib/samplePage';

export function showBasemap(state: AnyMapViewState, visible: boolean): void {
  // A map that takes the style directly gets it *as* its design from the
  // layer; blanking first would only load one style to throw it away. Going
  // back to the provider's own basemap is still done here.
  if (!visible && state.serviceRegistry.has(VectorStyleSupportKey)) return;
  state.mapDesignType = visible ? MapLibreDesign.OsmBrightJa : MapLibreDesign.None;
}
