---
title: GeoPackage
description: Shows aerial photo tiles and features such as buildings, roads and railways from a single .gpkg file. Click a feature to show its attributes.
category: extension
order: 7
---

GeoPackage (`.gpkg`) is a format that puts map tiles and features (buildings, roads and so on) into a single file.
You don't need a server: put the file in place, and it shows on the map. The browser reads only the parts needed for what is in view, not the whole file.

```sh
npm install @mapconductor/astro-geopackage @mapconductor/astro-vectortile
```

This page's `tokyo-station.gpkg` (about 4 MB) holds two kinds of data around Tokyo Station.

- `tokyo_station`: aerial photo tiles, shown with `GeoPackageRasterLayer`.
- `building` `road` `railway` `waterarea` `label`: features, shown with `VectorTileLayer` and a style (`features.style.json`) that sets the colors and line widths.

```mapconductor show-code
MapLibreMapView {
    cameraPosition = MapCameraPosition(position = (35.6812, 139.7671), zoom = 16)

    var picked = null
    var clickedAt = null

    GeoPackageRasterLayer {
        url = "./tokyo-station.gpkg"
        table = "tokyo_station"
        attribution = "Source: [Geospatial Information Authority of Japan](https://maps.gsi.go.jp/development/ichiran.html)"
    }

    VectorTileLayer {
        style = "./features.style.json"
        zIndex = 1
        onClick { feature, position ->
            picked = feature
            clickedAt = position
        }
    }

    onMapClick { clickedAt = null }

    if (clickedAt != null) {
        InfoBubble {
            position = clickedAt
            content {
                **{{ picked.sourceLayer }}** (id {{ picked.id }})

                Type code {{ picked.properties.ftCode }} · {{ picked.properties.knj }}
            }
        }
    }
}
```

Click a building, a road or a railway, and the bubble shows the name of that feature's table (`feature.sourceLayer`) and its attributes (`feature.properties`).
For a place name (`label`), the name is in `knj`. Click an empty spot to close it.

The clicked feature is found with the index (R-tree) inside the GeoPackage, by reading only the area around the clicked point.
The whole file is never read again. You can click features in the GeoPackage tables the style draws, and the one drawn on top is picked.

## Styling the features

`features.style.json` is a MapLibre style. Write the data's location after `geopackage://`. For a file next to this document, you can start it with `./`.

```json
"sources": {
  "gpkg": { "type": "vector", "url": "geopackage://./tokyo-station.gpkg" }
},
"layers": [
  { "id": "building-0", "type": "fill", "source": "gpkg", "source-layer": "building",
    "paint": { "fill-color": "#f59e0b", "fill-opacity": 0.45 } }
]
```

In `source-layer`, write the name of a GeoPackage table (such as `building`).

GeoPackage also suits large amounts of data. Even a file of several hundred MB shows as soon as the page opens, because only the parts needed for what is in view are read (it is faster when the features in the file are ordered so that nearby ones sit together).

Data: made from data by the Geospatial Information Authority of Japan (seamless aerial photos, experimental vector tiles).
