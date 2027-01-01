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
// MapLibre map view
MapLibreMapView {
    // Initial camera: the center as (lat, lng) and zoom (higher = closer)
    // Around Tokyo Station
    cameraPosition = MapCameraPosition(position = (35.6812, 139.7671), zoom = 16)

    // The clicked feature. null at first
    var picked = null
    // Where it was clicked. Used as the position of the bubble
    var clickedAt = null

    // Overlay the image tiles (aerial photos) in the GeoPackage
    GeoPackageRasterLayer {
        url = "./tokyo-station.gpkg"  // The GeoPackage file, relative to this document
        table = "tokyo_station"  // Name of the image tile table inside the file
        // Attribution (source), shown at the map's bottom right. One line of Markdown
        attribution = "Source: [Geospatial Information Authority of Japan](https://maps.gsi.go.jp/development/ichiran.html)"
    }

    // Draw features such as buildings, roads and railways by the style
    // (the data location geopackage://… and the colors are in features.style.json)
    VectorTileLayer {
        style = "./features.style.json"  // MapLibre style, a file next to this document
        zIndex = 1  // Stacking order; higher is on top. Drawn above the photos
        // When a feature is clicked. feature is the clicked feature, position is where
        onClick { feature, position ->
            picked = feature
            clickedAt = position
        }
    }

    // When the map is clicked, first hide the bubble
    onMapClick { clickedAt = null }

    // If a feature was clicked, show the bubble
    if (clickedAt != null) {
        // Info bubble, attached to where it was clicked
        InfoBubble {
            position = clickedAt  // Show it where it was clicked
            // Content is Markdown. {{ … }} is replaced with the var's value
            // sourceLayer is the table name, properties are that feature's attributes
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
