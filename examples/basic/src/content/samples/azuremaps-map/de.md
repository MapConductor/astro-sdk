---
title: Azure Maps
description: Wechselt den Kartenanbieter zu Azure Maps. Nur der Name der Kartenansicht und das Design ändern sich; der Inhalt wird gleich geschrieben.
category: provider
order: 8
---

Mit `@mapconductor/astro-for-azuremaps` steht `AzureMapsMapView` zur Verfügung. Marker, Infoblasen und alles andere in der Karte schreiben Sie wie bei MapLibre.

```sh
npm install @mapconductor/astro-for-azuremaps
```

Karten von Azure Maps brauchen einen API-Schlüssel. Schreiben Sie ihn nicht ins Markdown, sondern als `PUBLIC_AZURE_MAPS_SUBSCRIPTION_KEY` in die `.env` der Website; der Build liest ihn von dort.
Der Schlüssel gelangt in den Browser. Beschränken Sie daher die Websites, die ihn nutzen dürfen, auf Ihre eigene Domain.

```sh
# .env (nicht ins Repository aufnehmen)
PUBLIC_AZURE_MAPS_SUBSCRIPTION_KEY=…
```

```mapconductor show-code
AzureMapsMapView {
    cameraPosition = MapCameraPosition(position = (35.6812, 139.7671), zoom = 14)
    mapDesign = AzureMapsDesign.Road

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
