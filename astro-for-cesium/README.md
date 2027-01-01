# @mapconductor/astro-for-cesium

The Cesium map view for [MapConductor for Astro](https://github.com/MapConductor/astro-sdk): a ```` ```mapconductor ```` block in Markdown becomes a map drawn with [CesiumJS](https://cesium.com/platform/cesiumjs/).

![Cesium map drawn by MapConductor for Astro](https://raw.githubusercontent.com/MapConductor/astro-sdk/main/docs/images/cesium.jpg)

## Install

```sh
npm install @mapconductor/astro-sdk @mapconductor/astro-for-cesium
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
CesiumMapView {
    cameraPosition = MapCameraPosition(position = (35.6812, 139.7671), zoom = 14)
    mapDesign = CesiumDesign.Default

    Marker {
        position = (35.6812, 139.7671)
        icon = DefaultMarkerIcon(fillColor = "#e60012", label = "S")
    }
}
```
````

Map views: `CesiumMapView`. Designs: `CesiumDesign.*`.
The elements inside the map (`Marker`, `InfoBubble`, `Circle`, `Polyline`, …) and the extensions work the same with every provider.

Cesium's workers and assets are loaded from a CDN (the installed release) unless the site sets `window.CESIUM_BASE_URL`.


## Links

- [MapConductor for Astro](https://github.com/MapConductor/astro-sdk): the other providers, the extensions, and the sample site
- [The map DSL](https://github.com/MapConductor/astro-sdk/blob/main/MAP_DSL.md)
