# @mapconductor/astro-heatmap

Heatmap for [MapConductor for Astro](https://github.com/MapConductor/astro-sdk). `HeatmapOverlay` with `HeatmapPoint` / `HeatmapPoints`: a heatmap of weighted points.

![Heatmap drawn by MapConductor for Astro](https://raw.githubusercontent.com/MapConductor/astro-sdk/main/docs/images/heatmap.jpg)

## Install

```sh
npm install @mapconductor/astro-sdk @mapconductor/astro-heatmap @mapconductor/astro-for-maplibre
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
    cameraPosition = MapCameraPosition(position = (35.681, 139.767), zoom = 13)

    HeatmapOverlay {
        radiusPx = 40
        opacity = 0.8

        HeatmapPoints {
            states = [
                HeatmapPointState(position = (35.68056, 139.76938)),
                HeatmapPointState(position = (35.67985, 139.76477), weight = 2),
                HeatmapPointState(position = (35.68377, 139.76560)),
            ]
        }
    }
}
```
````

It works inside the map view of any provider package (`@mapconductor/astro-for-*`).

## Links

- [MapConductor for Astro](https://github.com/MapConductor/astro-sdk): the providers, the other extensions, and the sample site
- [The map DSL](https://github.com/MapConductor/astro-sdk/blob/main/MAP_DSL.md)
