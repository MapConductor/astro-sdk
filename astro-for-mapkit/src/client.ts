/**
 * `@mapconductor/astro-for-mapkit/client`: defines the map element. Imported by the component.
 * No CSS: MapKit JS is loaded from Apple's CDN (js-for-mapkit's loadMapKit) and styles itself.
 */
import { MapKitMapViewElement } from './MapKitMapViewElement';

if (!customElements.get('mc-mapkit-map-view')) customElements.define('mc-mapkit-map-view', MapKitMapViewElement);

export { MapKitMapViewElement };
// The real design in the browser: what `state.mapDesignType` holds and compares `===` with.
export { MapKitMapDesign } from '@mapconductor/js-for-mapkit';
export type { MapKitViewStateInterface } from '@mapconductor/js-for-mapkit';
