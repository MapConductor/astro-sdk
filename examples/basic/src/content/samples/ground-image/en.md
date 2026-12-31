---
title: Putting an image on the ground
description: Sets two corners (southwest and northeast) and puts an aerial photo on the ground.
category: layer
order: 2
---

`GroundImage` puts an image on a rectangle (`bounds`) on the map. A relative path in `imageUrl` is resolved from where this document is.
Here an aerial photo of the University of Eswatini is placed, with its frame outlined.

```mapconductor show-code
MapLibreMapView {
    cameraPosition = MapCameraPosition(position = (-26.4792, 31.3062), zoom = 15)

    GroundImage {
        bounds = GeoRectBounds(southWest = (-26.484901, 31.299598), northEast = (-26.473569, 31.312881))
        imageUrl = "./university_of_eswatini.png"
        opacity = 1.0
    }

    Polyline {
        points = [(-26.473569, 31.312881), (-26.473569, 31.299598), (-26.484901, 31.299598), (-26.484901, 31.312881), (-26.473569, 31.312881)]
        strokeColor = "#ff0000"
        strokeWidth = 2.dp
    }
}
```
