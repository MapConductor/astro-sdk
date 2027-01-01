# @mapconductor/astro-kml

KML for [MapConductor for Astro](https://github.com/MapConductor/astro-sdk). `KMLLayer`: draws a KML file with its own styles, and reports the placemark under a click.

![KML drawn by MapConductor for Astro](https://raw.githubusercontent.com/MapConductor/astro-sdk/main/docs/images/kml.jpg)

## Install

```sh
npm install @mapconductor/astro-sdk @mapconductor/astro-kml @mapconductor/astro-for-maplibre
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
    cameraPosition = MapCameraPosition(position = (34.9990, 135.7820), zoom = 15)

    var clickedAt = null
    var place = null

    KMLLayer {
        source = "./higashiyama.kml"
        onClick { feature, position ->
            clickedAt = position
            place = feature.properties
        }
    }

    if (clickedAt != null) {
        InfoBubble {
            position = clickedAt
            content { **{{ place.name }}** }
        }
    }
}
```
````

It works inside the map view of any provider package (`@mapconductor/astro-for-*`).

## Links

- [MapConductor for Astro](https://github.com/MapConductor/astro-sdk): the providers, the other extensions, and the sample site
- [The map DSL](https://github.com/MapConductor/astro-sdk/blob/main/MAP_DSL.md)
