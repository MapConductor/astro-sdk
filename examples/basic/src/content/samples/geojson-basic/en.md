---
title: GeoJSON basics
description: Loads a GeoJSON file placed next to the document and draws a polygon with holes.
category: extension
order: 1
---

Install `@mapconductor/astro-geojson` to use `GeoJSONLayer`. There is nothing to add to astro.config.
Write the GeoJSON file in `source`. A relative path is resolved from where this document is.
Here we draw a polygon in Dubai with two holes (`./dubai.geojson`).

```sh
npm install @mapconductor/astro-geojson
```

```mapconductor show-code
// MapLibre map view
MapLibreMapView {
    // Initial camera: the center as (lat, lng) and zoom (higher = closer)
    // Here, Dubai
    cameraPosition = MapCameraPosition(position = (25.255377, 55.3089185), zoom = 13)

    // A layer that loads and draws a GeoJSON file (astro-geojson)
    GeoJSONLayer {
        source = "./dubai.geojson"  // The GeoJSON file, relative to this document
        // Area fill. The last 2 digits of "#RRGGBBAA" are opacity (7f is about half)
        fillColor = "#3bb2d07f"
        strokeColor = "#1d7082"  // Outline color
        strokeWidth = 2  // Outline width (px on screen)
    }
}
```

In a color written as `"#rrggbbaa"`, the last two digits are the opacity (`7f` is about half transparent).
