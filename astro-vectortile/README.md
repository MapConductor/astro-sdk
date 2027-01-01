# @mapconductor/astro-vectortile

Vector tiles for [MapConductor for Astro](https://github.com/MapConductor/astro-sdk). `VectorTileLayer`: draws vector tiles with a MapLibre style, on any provider. The style can read `pmtiles://` and `geopackage://` sources.

![Vector tiles drawn by MapConductor for Astro](https://raw.githubusercontent.com/MapConductor/astro-sdk/main/docs/images/vectortile.jpg)

## Install

```sh
npm install @mapconductor/astro-sdk @mapconductor/astro-vectortile @mapconductor/astro-for-maplibre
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
MapLibreMapView {
    cameraPosition = MapCameraPosition(position = (43.7696, 11.2558), zoom = 14)

    VectorTileLayer {
        style = "./florence.style.json"
    }
}
```
````

Relative references in the style are resolved from the style file, and the build serves them.

It works inside the map view of any provider package (`@mapconductor/astro-for-*`).

## Links

- [MapConductor for Astro](https://github.com/MapConductor/astro-sdk): the providers, the other extensions, and the sample site
- [The map DSL](https://github.com/MapConductor/astro-sdk/blob/main/MAP_DSL.md)
