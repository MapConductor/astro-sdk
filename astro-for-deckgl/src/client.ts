/** `@mapconductor/astro-for-deckgl/client`: defines the map element. Imported by the component. */
// No CSS: deck.gl draws on a canvas of its own (react-for-deckgl has no style.css either).
import { DeckGLMapViewElement } from './DeckGLMapViewElement';

if (!customElements.get('mc-deckgl-map-view')) customElements.define('mc-deckgl-map-view', DeckGLMapViewElement);

export { DeckGLMapViewElement };
export { DeckGLDesign } from './design';
export type { DeckGLMapViewStateInterface } from '@mapconductor/js-for-deckgl';
