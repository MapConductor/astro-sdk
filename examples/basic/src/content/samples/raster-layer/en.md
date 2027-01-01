---
title: Raster layer
description: Lays map tiles from the Geospatial Information Authority of Japan over the map, with an attribution.
category: layer
order: 1
---

In `RasterLayer`'s `source`, write a template for the tile URL (`{z}/{x}/{y}`).
The sources written in `attributionRules` are listed in the attribution at the bottom right of the map. The text is one line of Markdown, and links work.

```mapconductor show-code
// MapLibre map view
MapLibreMapView {
    // Initial camera: the center as (lat, lng) and zoom (higher = closer)
    // Here, around Mount Fuji
    cameraPosition = MapCameraPosition(position = (35.3606, 138.7274), zoom = 11)

    // Raster layer: overlays image tiles on the map
    RasterLayer {
        // Where the tiles come from. UrlTemplate gives them as a URL pattern
        source = RasterLayerSource.UrlTemplate(
            // {z} is the zoom, {x} and {y} the tile's column and row.
            // The map fills them in to match the view
            // Here, the standard map of the Geospatial Information Authority of Japan
            template = "https://cyberjapandata.gsi.go.jp/xyz/std/{z}/{x}/{y}.png",
            tileSize = 256,  // The side of each served tile image (px)
            maxZoom = 18,  // Tiles exist up to zoom 18
            // Attribution (source), shown at the bottom right of the map. The text is
            // one line of Markdown, and [text](URL) becomes a link
            attributionRules = [
                AttributionRule(attribution = "Source: [Geospatial Information Authority of Japan](https://maps.gsi.go.jp/development/ichiran.html)"),
            ],
        )
        opacity = 0.8  // Opacity: 0 clear, 1 opaque; at 0.8 the map below shows through
    }
}
```

`opacity` lets the map below show through. Here it is 0.8.
