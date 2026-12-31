/**
 * `@mapconductor/astro-for-googlemaps/client`: defines the map elements. Imported by the components.
 * No stylesheet: the Maps JS API brings its own.
 */
import { GoogleMapViewElement, GoogleMapView2DElement } from './GoogleMapViewElement';

if (!customElements.get('mc-google-map-view')) customElements.define('mc-google-map-view', GoogleMapViewElement);
if (!customElements.get('mc-google-map-view-2d')) customElements.define('mc-google-map-view-2d', GoogleMapView2DElement);

export { GoogleMapViewElement, GoogleMapView2DElement };
export { GoogleMapDesign } from './design';
export type { GoogleMapViewStateInterface } from '@mapconductor/js-for-googlemaps';
