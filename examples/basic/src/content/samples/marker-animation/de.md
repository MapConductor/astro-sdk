---
title: Marker-Animation
description: Herabfallen (Drop) und Hüpfen (Bounce). Ein Klick auf einen Marker spielt seine Animation ab.
category: marker
order: 1
---

Geben Sie unter `animation` `MarkerAnimation.Drop` oder `MarkerAnimation.Bounce` an, bewegt sich der Marker, sobald er auf der Karte erscheint.
Weisen Sie `animation` beim Klick auf den Marker erneut zu, wird die Animation noch einmal abgespielt.

```mapconductor show-code
// Kartenansicht von MapLibre
MapLibreMapView {
    // Anfangskamera: Mittelpunkt (Breite, Länge) und zoom (größer = näher)
    cameraPosition = MapCameraPosition(position = (35.6812, 139.7671), zoom = 15)

    // Marker, der von oben herabfällt
    Marker {
        id = "drop"  // Name des Markers
        position = (35.6830, 139.7650)  // Position (Breite, Länge)
        icon = DefaultMarkerIcon(fillColor = "#2563eb", label = "Drop")  // Blaue Nadel
        animation = MarkerAnimation.Drop  // Fällt von oben herab, wenn er auf der Karte erscheint
        // Beim Klick animation des Markers neu zuweisen → er bewegt sich noch einmal
        // Wie bei marker.animation lassen sich Eigenschaften des Markers direkt zuweisen
        onClick { marker -> marker.animation = MarkerAnimation.Drop }
    }

    // Hüpfender Marker
    Marker {
        id = "bounce"  // Name des Markers
        position = (35.6795, 139.7692)
        icon = DefaultMarkerIcon(fillColor = "#dc2626", label = "Bounce")  // Rote Nadel
        animation = MarkerAnimation.Bounce  // Hüpft, wenn er auf der Karte erscheint
        // Beim Klick noch einmal hüpfen lassen
        onClick { marker -> marker.animation = MarkerAnimation.Bounce }
    }
}
```
