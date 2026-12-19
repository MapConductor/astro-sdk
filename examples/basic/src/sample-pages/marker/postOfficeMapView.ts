/**
 * The React / Vue examples' PostOfficeMapProvider: the post office page gets a
 * MapLibre 2D map of its own, so it can pass `markerTilingOptions` (marker
 * tiling is fixed when a map is created; the shared map cannot take it).
 *
 * `<mc-post-office-map-view>` is `<mc-maplibre-map-view-2d>` with the page's
 * MarkerTilingOptions. The options hold a function (`iconScaleCallback`), which
 * the server cannot send, so they are added here, before the map is created
 * (the element creates the map a microtask after it is connected).
 */
import { MarkerTilingOptions } from '@mapconductor/js-sdk-core';
import { MapLibreMapView2DElement } from '@mapconductor/astro-for-maplibre/client';

export const POST_OFFICE_MAP_TAG = 'mc-post-office-map-view';

const MARKER_TILING_OPTIONS: MarkerTilingOptions = {
  ...MarkerTilingOptions.Default,
  iconScaleCallback: (_state, zoom) => zoom > 10 ? 0.8 : zoom > 5 ? 0.5 : 0.2,
};

class PostOfficeMapViewElement extends MapLibreMapView2DElement {
  override connectedCallback(): void {
    this.updateParams({ markerTilingOptions: MARKER_TILING_OPTIONS });
    super.connectedCallback();
  }
}

if (!customElements.get(POST_OFFICE_MAP_TAG)) customElements.define(POST_OFFICE_MAP_TAG, PostOfficeMapViewElement);
