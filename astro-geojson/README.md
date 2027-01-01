# @mapconductor/astro-geojson

GeoJSON for [MapConductor for Astro](https://github.com/MapConductor/astro-sdk). `GeoJSONLayer`: draws a GeoJSON file and reports the feature under a click.

![GeoJSON drawn by MapConductor for Astro](https://raw.githubusercontent.com/MapConductor/astro-sdk/main/docs/images/geojson.jpg)

## Install

```sh
npm install @mapconductor/astro-sdk @mapconductor/astro-geojson @mapconductor/astro-for-maplibre
```

```js
// astro.config.mjs
import { defineConfig } from 'astro/config';
import mapconductor from '@mapconductor/astro-sdk/integration';

export default defineConfig({
  integrations: [mapconductor()],
});
```

The integration finds installed provider and extension packages by itself: nothing else to register.

## Use

````md
```mapconductor
MapLibreMapView2D {
    cameraPosition = MapCameraPosition(position = (15.0, 160.0), zoom = 1.3)

    GeoJSONLayer {
        source = "./earthquakes.geojson"
        fillColor = "#dc2626cc"
        strokeColor = Color.White
        pointRadius = 4
    }
}
```
````

`source` is a path next to the Markdown file (the build serves it) or an `https://` URL.

It works inside the map view of any provider package (`@mapconductor/astro-for-*`).

## Links

- [MapConductor for Astro](https://github.com/MapConductor/astro-sdk): the providers, the other extensions, and the sample site
- [The map DSL](https://github.com/MapConductor/astro-sdk/blob/main/MAP_DSL.md)
