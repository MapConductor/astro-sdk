---
title: Raster layer
description: Lays map tiles from the Geospatial Information Authority of Japan over the map, with an attribution.
category: layer
order: 1
---

In `RasterLayer`'s `source`, write a template for the tile URL (`{z}/{x}/{y}`).
The sources written in `attributionRules` are listed in the attribution at the bottom right of the map. The text is one line of Markdown, and links work.

```mapconductor show-code
MapLibreMapView {
    cameraPosition = MapCameraPosition(position = (35.3606, 138.7274), zoom = 11)

    RasterLayer {
        source = RasterLayerSource.UrlTemplate(
            template = "https://cyberjapandata.gsi.go.jp/xyz/std/{z}/{x}/{y}.png",
            tileSize = 256,
            maxZoom = 18,
            attributionRules = [
                AttributionRule(attribution = "Source: [Geospatial Information Authority of Japan](https://maps.gsi.go.jp/development/ichiran.html)"),
            ],
        )
        opacity = 0.8
    }
}
```

`opacity` lets the map below show through. Here it is 0.8.
