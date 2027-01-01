# MapConductor for Astro

Write maps in Markdown. A ```` ```mapconductor ```` code block in an Astro site becomes an interactive map, with no JavaScript to write. The names of elements and properties are the same as in MapConductor's Android, iOS and React SDKs, and one block runs on 14 map providers.

![A marker and its bubble, written in a Markdown code block](docs/images/hello-map.jpg)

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

## Quick start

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

That is all: the integration finds the installed provider and extension packages, and every ```` ```mapconductor ```` block in your Markdown becomes a map.

- The build checks each block (every name, in every branch), so a mistake stops the build with its file and line.
- Bubble content is plain Markdown.
- `var`, `onClick { … }` and `if` are all the interaction there is: enough to read a map, not to build an app.
- The same elements are also Astro components for `.astro` pages (see [astro-sdk](astro-sdk/README.md)).

The whole language is in [MAP_DSL.md](MAP_DSL.md) (Japanese).

## Providers

![The same map on the 14 providers](docs/images/providers.jpg)

Change the map view's name to change the provider. The elements inside stay the same.

| Package | Map views | API key (build environment) |
|---|---|---|
| [`@mapconductor/astro-for-maplibre`](astro-for-maplibre/README.md) | `MapLibreMapView`, `MapLibreMapView2D` | none |
| [`@mapconductor/astro-for-googlemaps`](astro-for-googlemaps/README.md) | `GoogleMapView`, `GoogleMapView2D` | `PUBLIC_GOOGLE_MAPS_API_KEY` |
| [`@mapconductor/astro-for-mapbox`](astro-for-mapbox/README.md) | `MapboxMapView`, `MapboxMapView2D` | `PUBLIC_MAPBOX_ACCESS_TOKEN` |
| [`@mapconductor/astro-for-arcgis`](astro-for-arcgis/README.md) | `ArcGISMapView`, `ArcGISMapView2D` | `PUBLIC_ARCGIS_API_KEY` |
| [`@mapconductor/astro-for-here`](astro-for-here/README.md) | `HereMapView` | `PUBLIC_HERE_API_KEY` |
| [`@mapconductor/astro-for-tomtom`](astro-for-tomtom/README.md) | `TomTomMapView`, `TomTomMapView2D` | `PUBLIC_TOMTOM_API_KEY` |
| [`@mapconductor/astro-for-maptiler`](astro-for-maptiler/README.md) | `MapTilerMapView`, `MapTilerMapView2D` | `PUBLIC_MAPTILER_API_KEY` |
| [`@mapconductor/astro-for-azuremaps`](astro-for-azuremaps/README.md) | `AzureMapsMapView` | `PUBLIC_AZURE_MAPS_SUBSCRIPTION_KEY` |
| [`@mapconductor/astro-for-mapkit`](astro-for-mapkit/README.md) | `MapKitMapView` | `PUBLIC_MAPKIT_TOKEN` |
| [`@mapconductor/astro-for-longdo`](astro-for-longdo/README.md) | `LongdoMapView`, `LongdoMapView2D` | `PUBLIC_LONGDO_API_KEY` |
| [`@mapconductor/astro-for-leaflet`](astro-for-leaflet/README.md) | `LeafletMapView` | none |
| [`@mapconductor/astro-for-openlayers`](astro-for-openlayers/README.md) | `OpenLayersMapView` | none |
| [`@mapconductor/astro-for-deckgl`](astro-for-deckgl/README.md) | `DeckGLMapView` | none |
| [`@mapconductor/astro-for-cesium`](astro-for-cesium/README.md) | `CesiumMapView` | none |

API keys are never written in the Markdown. Put them in `.env` (see [`examples/basic/.env.example`](examples/basic/.env.example)). They are written into the built pages, so use keys restricted to your site's domain.

## Extensions

| | Package | Elements |
|---|---|---|
| <img src="docs/images/geojson.jpg" width="200" alt="GeoJSON"> | [`@mapconductor/astro-geojson`](astro-geojson/README.md) | `GeoJSONLayer` |
| <img src="docs/images/kml.jpg" width="200" alt="KML"> | [`@mapconductor/astro-kml`](astro-kml/README.md) | `KMLLayer` |
| <img src="docs/images/heatmap.jpg" width="200" alt="Heatmap"> | [`@mapconductor/astro-heatmap`](astro-heatmap/README.md) | `HeatmapOverlay`, `HeatmapPoint`, `HeatmapPoints` |
| <img src="docs/images/marker-clustering.jpg" width="200" alt="Marker clustering"> | [`@mapconductor/astro-marker-clustering`](astro-marker-clustering/README.md) | `MarkerClusterGroup` |
| <img src="docs/images/pmtiles.jpg" width="200" alt="PMTiles"> | [`@mapconductor/astro-pmtiles`](astro-pmtiles/README.md) | `PMTilesRasterLayer` |
| <img src="docs/images/geopackage.jpg" width="200" alt="GeoPackage"> | [`@mapconductor/astro-geopackage`](astro-geopackage/README.md) | `GeoPackageRasterLayer` |
| <img src="docs/images/vectortile.jpg" width="200" alt="Vector tiles"> | [`@mapconductor/astro-vectortile`](astro-vectortile/README.md) | `VectorTileLayer` |

Install an extension next to a provider; its elements can then be written inside any map view.

## Samples

[`examples/basic`](examples/basic) is the sample site: 35 pages, each in Japanese, English, German, Spanish (Latin America), Thai and Hindi. Every map is shown with the commented code that wrote it.

```sh
git clone --recurse-submodules https://github.com/MapConductor/astro-sdk.git
cd astro-sdk
npm install
cp examples/basic/.env.example examples/basic/.env   # optional: keys for the providers that need one
npm run dev
```

## Repository layout

| | |
|---|---|
| `astro-sdk/` | `@mapconductor/astro-sdk`: the integration, the Markdown block compiler, the map elements and components. |
| `astro-for-*/` | The provider packages (map views and designs). |
| `astro-geojson/`, `astro-kml/`, `astro-heatmap/`, `astro-marker-clustering/`, `astro-pmtiles/`, `astro-geopackage/`, `astro-vectortile/` | The extension packages. |
| `js-*/` (submodules) | The shared web packages: `js-sdk-core`, `js-map-dsl` (the language, shared with docusaurus-sdk), `js-elements`, the `js-for-maplibre` and `js-for-arcgis` drivers, and the extensions' logic. The other providers' drivers come from npm. |
| `examples/basic/` | The sample site. |
| `docs/images/` | The screenshots in these READMEs. |

## License

Apache-2.0
