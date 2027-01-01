---
title: Marker animation
description: Falling (Drop) and bouncing (Bounce). Click a marker to play its animation.
category: marker
order: 1
---

Write `MarkerAnimation.Drop` or `MarkerAnimation.Bounce` in `animation`, and the marker moves when it appears on the map.
Assign `animation` again when the marker is clicked, and it moves once more.

```mapconductor show-code
// MapLibre map view
MapLibreMapView {
    // Initial camera: the center as (lat, lng) and zoom (higher = closer)
    cameraPosition = MapCameraPosition(position = (35.6812, 139.7671), zoom = 15)

    // A marker that drops from above
    Marker {
        id = "drop"  // The marker's name
        position = (35.6830, 139.7650)  // Where to place it (lat, lng)
        icon = DefaultMarkerIcon(fillColor = "#2563eb", label = "Drop")  // A blue pin
        animation = MarkerAnimation.Drop  // Drops from above when it appears on the map
        // When clicked, assign the marker's animation again → it plays again
        // You can assign directly to the marker's properties, as in marker.animation
        onClick { marker -> marker.animation = MarkerAnimation.Drop }
    }

    // A bouncing marker
    Marker {
        id = "bounce"  // The marker's name
        position = (35.6795, 139.7692)
        icon = DefaultMarkerIcon(fillColor = "#dc2626", label = "Bounce")  // A red pin
        animation = MarkerAnimation.Bounce  // Bounces when it appears on the map
        // When clicked, bounce again
        onClick { marker -> marker.animation = MarkerAnimation.Bounce }
    }
}
```
