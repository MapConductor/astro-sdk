/** `@mapconductor/astro-for-maptiler/client`: defines the map elements (`@mapconductor/js-elements/maptiler`). Imported by the components. */
import { getWorkerUrl, setWorkerUrl } from 'maplibre-gl';
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url';

// MapLibre GL v6 loads its worker from a URL: the installed maplibre-gl's, as
// Vite ships it, before the first map. Not over one a page (or another
// MapLibre-based provider) has already set.
if (!getWorkerUrl()) setWorkerUrl(workerUrl);

export * from '@mapconductor/js-elements/maptiler';
