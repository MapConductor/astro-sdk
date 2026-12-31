---
title: Leaflet
description: Wechselt den Kartenanbieter zu Leaflet. Nur der Name der Kartenansicht und das Design ändern sich; der Inhalt wird gleich geschrieben.
category: provider
order: 10
---

Mit `@mapconductor/astro-for-leaflet` steht `LeafletMapView` zur Verfügung. Marker, Infoblasen und alles andere in der Karte schreiben Sie wie bei MapLibre.

```sh
npm install @mapconductor/astro-for-leaflet
```

Ein API-Schlüssel ist nicht nötig.

```mapconductor show-code
LeafletMapView {
    cameraPosition = MapCameraPosition(position = (35.6812, 139.7671), zoom = 14)
    mapDesign = LeafletDesign.OpenStreetMap

    var selected = null

    Marker {
        id = "tokyo-station"
        position = (35.6812, 139.7671)
        icon = DefaultMarkerIcon(fillColor = "#e60012", label = "B")
        onClick { marker -> selected = marker }
    }

    onMapClick { selected = null }

    if (selected != null) {
        InfoBubble {
            marker = selected
            content { **Bahnhof Tokio** }
        }
    }
}
```
