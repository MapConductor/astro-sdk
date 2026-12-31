/** `@mapconductor/astro-for-azuremaps/client`: defines the map element. Imported by the component. */
// azure-maps-control's atlas.min.css (vue-for-azuremaps' / react-for-azuremaps' style.css).
import '@mapconductor/js-for-azuremaps/style.css';
import { AzureMapsMapViewElement } from './AzureMapsMapViewElement';

if (!customElements.get('mc-azuremaps-map-view')) customElements.define('mc-azuremaps-map-view', AzureMapsMapViewElement);

export { AzureMapsMapViewElement };
// The real design in the browser: what `state.mapDesignType` holds and compares `===` with.
export { AzureMapsDesign } from '@mapconductor/js-for-azuremaps';
export type { AzureMapsViewStateInterface } from '@mapconductor/js-for-azuremaps';
