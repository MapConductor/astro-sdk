# @mapconductor/astro-for-mapkit

The MapKit JS map view for [MapConductor for Astro](https://github.com/MapConductor/astro-sdk): a ```` ```mapconductor ```` block in Markdown becomes a map drawn with [MapKit JS](https://developer.apple.com/documentation/mapkitjs).

![MapKit JS map drawn by MapConductor for Astro](https://raw.githubusercontent.com/MapConductor/astro-sdk/main/docs/images/mapkit.jpg)

## Install

```sh
npm install @mapconductor/astro-sdk @mapconductor/astro-for-mapkit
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
MapKitMapView {
    cameraPosition = MapCameraPosition(position = (35.6812, 139.7671), zoom = 14)
    mapDesign = MapKitMapDesign.Standard

    Marker {
        position = (35.6812, 139.7671)
        icon = DefaultMarkerIcon(fillColor = "#e60012", label = "S")
    }
}
```
````

Map views: `MapKitMapView`. Designs: `MapKitMapDesign.*`.
The elements inside the map (`Marker`, `InfoBubble`, `Circle`, `Polyline`, …) and the extensions work the same with every provider.

## API key

The key is not written in the Markdown. The map view reads it from the build's environment:

```sh
# .env (not committed)
PUBLIC_MAPKIT_TOKEN=...
```

Only `PUBLIC_` variables are read, because they are written into the built pages. Use a key restricted to your site's domain.

## Links

- [MapConductor for Astro](https://github.com/MapConductor/astro-sdk): the other providers, the extensions, and the sample site
- [The map DSL](https://github.com/MapConductor/astro-sdk/blob/main/MAP_DSL.md)
