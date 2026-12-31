/// <reference types="astro/client" />
/**
 * `@mapconductor/astro-for-tomtom/client`: defines the map elements. Imported by the components.
 * No CSS import: the TomTom Orbis SDK loads MapLibre's CSS from its CDN (vue-for-tomtom).
 */
import { getWorkerUrl, setWorkerUrl } from 'maplibre-gl';
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url';
import { TomTomMapViewElement, TomTomMapView2DElement } from './TomTomMapViewElement';

// The Orbis SDK draws with maplibre-gl v6, which is ESM-only and loads its worker
// from a URL; js-for-tomtom does not register one. Before the first map, unless the
// page (or another MapLibre-based provider) already did (react-sdk examples/basic main.tsx).
if (!getWorkerUrl()) setWorkerUrl(workerUrl);

if (!customElements.get('mc-tomtom-map-view')) customElements.define('mc-tomtom-map-view', TomTomMapViewElement);
if (!customElements.get('mc-tomtom-map-view-2d')) customElements.define('mc-tomtom-map-view-2d', TomTomMapView2DElement);

export { TomTomMapViewElement, TomTomMapView2DElement };
export { TomTomDesign } from './design';
export type { TomTomViewStateInterface } from '@mapconductor/js-for-tomtom';
