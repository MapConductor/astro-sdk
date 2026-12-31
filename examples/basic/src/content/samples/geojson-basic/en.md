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
MapLibreMapView {
    cameraPosition = MapCameraPosition(position = (25.255377, 55.3089185), zoom = 13)

    GeoJSONLayer {
        source = "./dubai.geojson"
        fillColor = "#3bb2d07f"
        strokeColor = "#1d7082"
        strokeWidth = 2
    }
}
```

In a color written as `"#rrggbbaa"`, the last two digits are the opacity (`7f` is about half transparent).
