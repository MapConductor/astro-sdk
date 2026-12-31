/** `@mapconductor/astro-for-maptiler/client`: defines the map elements. Imported by the components. */
import '@mapconductor/js-for-maptiler/style.css';
import { getWorkerUrl, setWorkerUrl } from 'maplibre-gl';
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url';
import { MapTilerMapViewElement, MapTilerMapView2DElement } from './MapTilerMapViewElement';

// MapLibre GL v6 loads its worker from a URL. js-for-maplibre registers one
// itself; js-for-maptiler does not (it re-exports setWorkerUrl as
// setMapTilerWorkerUrl), so the installed maplibre-gl's worker is registered
// here, before the first map, as react-sdk's examples/basic main.tsx does.
// Not over one a page (or js-for-maplibre) has already set.
if (!getWorkerUrl()) setWorkerUrl(workerUrl);

if (!customElements.get('mc-maptiler-map-view')) customElements.define('mc-maptiler-map-view', MapTilerMapViewElement);
if (!customElements.get('mc-maptiler-map-view-2d')) customElements.define('mc-maptiler-map-view-2d', MapTilerMapView2DElement);

export { MapTilerMapViewElement, MapTilerMapView2DElement };
export { MapTilerDesign } from './design';
export type { MapTilerViewStateInterface } from '@mapconductor/js-for-maptiler';
