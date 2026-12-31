---
title: TomTom
description: Wechselt den Kartenanbieter zu TomTom. Nur der Name der Kartenansicht und das Design ändern sich; der Inhalt wird gleich geschrieben.
category: provider
order: 5
---

Mit `@mapconductor/astro-for-tomtom` steht `TomTomMapView` zur Verfügung. Marker, Infoblasen und alles andere in der Karte schreiben Sie wie bei MapLibre.

```sh
npm install @mapconductor/astro-for-tomtom
```

Karten von TomTom brauchen einen API-Schlüssel. Schreiben Sie ihn nicht ins Markdown, sondern als `PUBLIC_TOMTOM_API_KEY` in die `.env` der Website; der Build liest ihn von dort.
Der Schlüssel gelangt in den Browser. Beschränken Sie daher die Websites, die ihn nutzen dürfen, auf Ihre eigene Domain.

```sh
# .env (nicht ins Repository aufnehmen)
PUBLIC_TOMTOM_API_KEY=…
```

```mapconductor show-code
TomTomMapView {
    cameraPosition = MapCameraPosition(position = (35.6812, 139.7671), zoom = 14)
    mapDesign = TomTomMapDesign.Standard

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

Auch `TomTomMapView2D` ist verfügbar.
