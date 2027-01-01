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
// 3D-Kartenansicht (Globus) von ArcGIS. Nur der Name wechselt den Anbieter
ArcGISMapView {
    // Anfangskamera: Mittelpunkt (Breite, Länge), zoom (größer = näher),
    // tilt ist die Neigung gegenüber der Senkrechten (60 = schräg von oben)
    cameraPosition = MapCameraPosition(position = (35.6586, 139.7454), zoom = 15, tilt = 60)
    // Kartendesign, gewählt aus ArcGISDesign (Streets ist eine Straßenkarte)
    mapDesign = ArcGISDesign.Streets

    // Marker am Tokyo Tower. Mit ; getrennt passt alles in eine Zeile
    // position ist (Breite, Länge), icon die Standardnadel mit dem Buchstaben „T“
    Marker { position = (35.6586, 139.7454); icon = DefaultMarkerIcon(label = "T") }
}
```

## 2D-Karte (ArcGISMapView2D)

`ArcGISMapView2D` ist eine flache Karte. Ein Klick auf den Marker öffnet eine Infoblase.

```mapconductor show-code
// Ebene (2D) Kartenansicht von ArcGIS
ArcGISMapView2D {
    // Anfangskamera: Mittelpunkt (Breite, Länge) und zoom (größer = näher)
    cameraPosition = MapCameraPosition(position = (35.6812, 139.7671), zoom = 14)
    // Hellgraues Design
    mapDesign = ArcGISDesign.LightGray

    // var ist ein Wert, den sich die Karte merkt. Hier der ausgewählte Marker
    // null bedeutet „nichts ausgewählt“
    var selected = null

    // Marker am Bahnhof Tokio
    Marker {
        id = "station"  // Name des Markers
        position = (35.6812, 139.7671)  // Position (Breite, Länge)
        // Standardnadel. fillColor ist die Füllfarbe, label der Text in der Nadel,
        // labelTextColor die Farbe dieses Textes
        icon = DefaultMarkerIcon(fillColor = Color.Red, label = "B", labelTextColor = Color.White)
        // Den angeklickten Marker (marker) in selected speichern
        onClick { marker -> selected = marker }
    }

    // Klick auf die Karte außerhalb eines Markers hebt die Auswahl auf
    onMapClick { selected = null }

    // Die Infoblase nur zeigen, solange selected nicht null ist
    if (selected != null) {
        // Infoblase
        InfoBubble {
            marker = selected  // An welchen Marker sie gehört
            // Inhalt der Infoblase. In { } steht Markdown (**…** ist fett)
            content { **Bahnhof Tokio** — auch auf der 2D-Karte von ArcGIS schreiben Sie Infoblasen gleich. }
        }
    }
}
```
