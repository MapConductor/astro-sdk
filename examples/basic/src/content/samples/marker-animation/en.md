---
title: Marker animation
description: Falling (Drop) and bouncing (Bounce). Click a marker to play its animation.
category: marker
order: 1
---

Write `MarkerAnimation.Drop` or `MarkerAnimation.Bounce` in `animation`, and the marker moves when it appears on the map.
Assign `animation` again when the marker is clicked, and it moves once more.

```mapconductor show-code
MapLibreMapView {
    cameraPosition = MapCameraPosition(position = (35.6812, 139.7671), zoom = 15)

    Marker {
        id = "drop"
        position = (35.6830, 139.7650)
        icon = DefaultMarkerIcon(fillColor = "#2563eb", label = "Drop")
        animation = MarkerAnimation.Drop
        onClick { marker -> marker.animation = MarkerAnimation.Drop }
    }

    Marker {
        id = "bounce"
        position = (35.6795, 139.7692)
        icon = DefaultMarkerIcon(fillColor = "#dc2626", label = "Bounce")
        animation = MarkerAnimation.Bounce
        onClick { marker -> marker.animation = MarkerAnimation.Bounce }
    }
}
```
