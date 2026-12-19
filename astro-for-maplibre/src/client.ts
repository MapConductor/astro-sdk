/** `@mapconductor/astro-for-maplibre/client`: defines the map elements. Imported by the components. */
import '@mapconductor/js-for-maplibre/style.css';
import { MapLibreMapViewElement, MapLibreMapView2DElement } from './MapLibreMapViewElement';

if (!customElements.get('mc-maplibre-map-view')) customElements.define('mc-maplibre-map-view', MapLibreMapViewElement);
if (!customElements.get('mc-maplibre-map-view-2d')) customElements.define('mc-maplibre-map-view-2d', MapLibreMapView2DElement);

export { MapLibreMapViewElement, MapLibreMapView2DElement };
export { MapLibreDesign } from './design';
export type { MapLibreViewStateInterface } from '@mapconductor/js-for-maplibre';
