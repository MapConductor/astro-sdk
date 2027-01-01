# @mapconductor/astro-marker-clustering

Marker clustering for [MapConductor for Astro](https://github.com/MapConductor/astro-sdk). `MarkerClusterGroup`: groups nearby markers into one cluster marker with a count.

![Marker clustering drawn by MapConductor for Astro](https://raw.githubusercontent.com/MapConductor/astro-sdk/main/docs/images/marker-clustering.jpg)

## Install

```sh
npm install @mapconductor/astro-sdk @mapconductor/astro-marker-clustering @mapconductor/astro-for-maplibre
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
    cameraPosition = MapCameraPosition(position = (35.681, 139.767), zoom = 11)

    MarkerClusterGroup {
        clusterRadiusPx = 60

        Markers {
            source = "./post-offices.csv"
        }
    }
}
```
````

`clusterIcons = [ClusterIcon(minCount = …, icon = …), …]` changes the cluster icon by count. `Markers { source }` reads markers from a CSV file.

It works inside the map view of any provider package (`@mapconductor/astro-for-*`).

## Links

- [MapConductor for Astro](https://github.com/MapConductor/astro-sdk): the providers, the other extensions, and the sample site
- [The map DSL](https://github.com/MapConductor/astro-sdk/blob/main/MAP_DSL.md)
