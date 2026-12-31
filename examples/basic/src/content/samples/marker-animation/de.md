---
title: Marker-Animation
description: Herabfallen (Drop) und Hüpfen (Bounce). Ein Klick auf einen Marker spielt seine Animation ab.
category: marker
order: 1
---

Geben Sie unter `animation` `MarkerAnimation.Drop` oder `MarkerAnimation.Bounce` an, bewegt sich der Marker, sobald er auf der Karte erscheint.
Weisen Sie `animation` beim Klick auf den Marker erneut zu, wird die Animation noch einmal abgespielt.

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
