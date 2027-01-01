# @mapconductor/astro-for-maplibre

The MapLibre map view for [MapConductor for Astro](https://github.com/MapConductor/astro-sdk): a ```` ```mapconductor ```` block in Markdown becomes a map drawn with [MapLibre GL JS](https://maplibre.org/).

![MapLibre map drawn by MapConductor for Astro](https://raw.githubusercontent.com/MapConductor/astro-sdk/main/docs/images/maplibre.jpg)

## Install

```sh
npm install @mapconductor/astro-sdk @mapconductor/astro-for-maplibre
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
    cameraPosition = MapCameraPosition(position = (35.6812, 139.7671), zoom = 14)
    mapDesign = MapLibreDesign.OsmBrightJa

    Marker {
        position = (35.6812, 139.7671)
        icon = DefaultMarkerIcon(fillColor = "#e60012", label = "S")
    }
}
```
````

Map views: `MapLibreMapView` / `MapLibreMapView2D`. `MapLibreMapView` is a globe by default; `MapLibreMapView2D` is Web Mercator. Designs: `MapLibreDesign.*`.
The elements inside the map (`Marker`, `InfoBubble`, `Circle`, `Polyline`, …) and the extensions work the same with every provider.

No API key: the default designs use OpenStreetMap-based styles.


## Links

- [MapConductor for Astro](https://github.com/MapConductor/astro-sdk): the other providers, the extensions, and the sample site
- [The map DSL](https://github.com/MapConductor/astro-sdk/blob/main/MAP_DSL.md)
