/**
 * `@mapconductor/astro-sdk/client`: what a page `<script>` imports. The
 * elements are `@mapconductor/js-elements` (shared with hugo-sdk).
 *
 * ```astro
 * <script>
 *   import { getMarkerState, getMapView } from '@mapconductor/astro-sdk/client';
 *   const castle = getMarkerState('castle');      // the MarkerState the map draws
 *   castle.onClick = () => { castle.position = ...; };
 *   getMapView('map').onMapClick = (point) => { ... };
 * </script>
 * ```
 *
 * Importing it also defines the overlay elements; each component's own script
 * imports it, so a page that uses one never has to.
 */
export * from '@mapconductor/js-elements';
