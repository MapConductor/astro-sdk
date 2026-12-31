---
title: ArcGIS
description: Wechselt den Kartenanbieter zu ArcGIS. Nur der Name der Kartenansicht ändert sich; der Inhalt wird gleich geschrieben.
category: provider
order: 1
---

Den Kartenanbieter wählen Sie über den Namen der Kartenansicht. Ersetzen Sie `MapLibreMapView` durch `ArcGISMapView`, und dieselben Marker und Formen erscheinen auf einer ArcGIS-Karte.

## Vorbereitung

Installieren Sie den ArcGIS-Anbieter. Die Kartenbibliothek (`@arcgis/core`) wird mit installiert.

```sh
npm install @mapconductor/astro-for-arcgis
```

Karten von ArcGIS brauchen einen API-Schlüssel. Schreiben Sie ihn nicht ins Markdown, sondern als `PUBLIC_ARCGIS_API_KEY` in die `.env` der Website; der Build liest ihn von dort.

```sh
# .env (nicht ins Repository aufnehmen)
PUBLIC_ARCGIS_API_KEY=…
```

Der Schlüssel gelangt in den Browser (das gilt für jede ArcGIS-Webkarte). Beschränken Sie in den Einstellungen der ArcGIS Location Platform die Websites, die den Schlüssel nutzen dürfen, auf Ihre eigene Domain.

## 3D-Karte (ArcGISMapView)

`ArcGISMapView` ist ein 3D-Globus. Mit `tilt` blickt die Kamera schräg nach unten. Das Design wählen Sie aus `ArcGISDesign`.

```mapconductor show-code
ArcGISMapView {
    cameraPosition = MapCameraPosition(position = (35.6586, 139.7454), zoom = 15, tilt = 60)
    mapDesign = ArcGISDesign.Streets

    Marker { position = (35.6586, 139.7454); icon = DefaultMarkerIcon(label = "T") }
}
```

## 2D-Karte (ArcGISMapView2D)

`ArcGISMapView2D` ist eine flache Karte. Ein Klick auf den Marker öffnet eine Infoblase.

```mapconductor show-code
ArcGISMapView2D {
    cameraPosition = MapCameraPosition(position = (35.6812, 139.7671), zoom = 14)
    mapDesign = ArcGISDesign.LightGray

    var selected = null

    Marker {
        id = "station"
        position = (35.6812, 139.7671)
        icon = DefaultMarkerIcon(fillColor = Color.Red, label = "B", labelTextColor = Color.White)
        onClick { marker -> selected = marker }
    }

    onMapClick { selected = null }

    if (selected != null) {
        InfoBubble {
            marker = selected
            content { **Bahnhof Tokio** — auch auf der 2D-Karte von ArcGIS schreiben Sie Infoblasen gleich. }
        }
    }
}
```
