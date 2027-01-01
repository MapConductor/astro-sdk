# @mapconductor/astro-geopackage

GeoPackage for [MapConductor for Astro](https://github.com/MapConductor/astro-sdk). `GeoPackageRasterLayer`: a raster layer read from the tiles of a GeoPackage file (EPSG:3857). Its features are drawn with `VectorTileLayer` from `@mapconductor/astro-vectortile` (`geopackage://` in the style).

![GeoPackage drawn by MapConductor for Astro](https://raw.githubusercontent.com/MapConductor/astro-sdk/main/docs/images/geopackage.jpg)

## Install

```sh
npm install @mapconductor/astro-sdk @mapconductor/astro-geopackage @mapconductor/astro-for-maplibre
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
    cameraPosition = MapCameraPosition(position = (35.6812, 139.7671), zoom = 16)

    GeoPackageRasterLayer {
        url = "./tokyo-station.gpkg"
        table = "tokyo_station"
        attribution = "Source: [GSI Japan](https://maps.gsi.go.jp/development/ichiran.html)"
    }
}
```
````

It works inside the map view of any provider package (`@mapconductor/astro-for-*`).

## Links

- [MapConductor for Astro](https://github.com/MapConductor/astro-sdk): the providers, the other extensions, and the sample site
- [The map DSL](https://github.com/MapConductor/astro-sdk/blob/main/MAP_DSL.md)
