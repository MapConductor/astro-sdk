# @mapconductor/astro-sdk

The core of [MapConductor for Astro](https://github.com/MapConductor/astro-sdk): the Astro integration that turns ```` ```mapconductor ```` blocks in Markdown into maps, the map elements (`Marker`, `InfoBubble`, `Circle`, …), and the same elements as Astro components.

![A marker and its bubble drawn by MapConductor for Astro](https://raw.githubusercontent.com/MapConductor/astro-sdk/main/docs/images/hello-map.jpg)

A map also needs a provider package, such as `@mapconductor/astro-for-maplibre`.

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

The integration finds installed provider and extension packages by itself. It also serves the tile service worker (`/tile-sw.js`) that draws some layers as raster tiles in the browser.

## Write a map in Markdown

````md
```mapconductor
MapLibreMapView {
    cameraPosition = MapCameraPosition(position = (35.6812, 139.7671), zoom = 14)
    mapDesign = MapLibreDesign.OsmBrightJa

    var selected = null

    Marker {
        id = "tokyo-station"
        position = (35.6812, 139.7671)
        icon = DefaultMarkerIcon(fillColor = "#e60012", label = "S")
        onClick { marker -> selected = marker }
    }

    onMapClick { selected = null }

    if (selected != null) {
        InfoBubble {
            marker = selected
            content {
                **Tokyo Station**

                A red-brick station building that opened in 1914.
            }
        }
    }
}
```
````

- `var` is a value the map remembers. Changing it in `onClick` redraws the map, and `if` decides what is shown.
- The content of a bubble is Markdown.
- The build checks every name in every block, so a mistake stops the build with its file and line.
- Add `show-code` after `mapconductor` to show the block's code under the map.

Elements: `Marker`, `Markers` (from a CSV, JSON or GeoJSON file), `Circle`, `Polyline`, `Polygon`, `Rectangle`, `GroundImage`, `RasterLayer`, `InfoBubble`, `ResetButton`. The names follow MapConductor's Android SDK. The whole language is in [MAP_DSL.md](https://github.com/MapConductor/astro-sdk/blob/main/MAP_DSL.md).

## Or use the components in `.astro`

```astro
---
import { MapLibreDesign, MapLibreMapView } from '@mapconductor/astro-for-maplibre';
import { InfoBubble, Marker, createGeoPoint, createMapCameraPosition } from '@mapconductor/astro-sdk';

const TOKYO = createGeoPoint({ latitude: 35.6812, longitude: 139.7671 });
const INITIAL_CAMERA = createMapCameraPosition({ position: TOKYO, zoom: 14 });
---
<div style="width: 100%; height: 480px">
  <MapLibreMapView id="map" mapDesignType={MapLibreDesign.OsmBright} cameraPosition={INITIAL_CAMERA}>
    <Marker id="hello" position={TOKYO} />
    <InfoBubble id="hello-bubble">
      <div style="padding: 8px 12px">Hello, MapConductor</div>
    </InfoBubble>
  </MapLibreMapView>
</div>

<script>
  import { getInfoBubble, getMapView, getMarkerState } from '@mapconductor/astro-sdk/client';

  const marker = getMarkerState('hello');
  const bubble = getInfoBubble('hello-bubble');

  marker.onClick = () => { bubble.marker = marker; };
  getMapView('map').onMapClick = () => { bubble.marker = null; };
</script>
```

The page writes the elements as HTML. A `<script>` takes their states, which work like the states of MapConductor's other SDKs.

## Links

- [MapConductor for Astro](https://github.com/MapConductor/astro-sdk): the providers, the extensions, and the sample site
- [The map DSL](https://github.com/MapConductor/astro-sdk/blob/main/MAP_DSL.md)
