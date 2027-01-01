---
title: Putting an image on the ground
description: Sets two corners (southwest and northeast) and puts an aerial photo on the ground.
category: layer
order: 2
---

`GroundImage` puts an image on a rectangle (`bounds`) on the map. A relative path in `imageUrl` is resolved from where this document is.
Here an aerial photo of the University of Eswatini is placed, with its frame outlined.

```mapconductor show-code
// MapLibre map view
MapLibreMapView {
    // Initial camera: the center as (lat, lng) and zoom (higher = closer)
    // Around the University of Eswatini. It is south of the equator, so lat is negative
    cameraPosition = MapCameraPosition(position = (-26.4792, 31.3062), zoom = 15)

    // Stick an image onto a rectangle on the ground
    GroundImage {
        // The area to cover: the southWest and northEast corners as (lat, lng)
        bounds = GeoRectBounds(southWest = (-26.484901, 31.299598), northEast = (-26.473569, 31.312881))
        imageUrl = "./university_of_eswatini.png"  // The image, relative to this document
        opacity = 1.0  // Opacity (0 to 1). 1.0 is not see-through
    }

    // Outline the image with a red line
    Polyline {
        // Go around the four corners and close back at the first point
        points = [(-26.473569, 31.312881), (-26.473569, 31.299598), (-26.484901, 31.299598), (-26.484901, 31.312881), (-26.473569, 31.312881)]
        strokeColor = "#ff0000"  // Red ("#RRGGBB")
        strokeWidth = 2.dp  // Line width (dp = length on screen)
    }
}
```
