---
title: Mapbox
description: Wechselt den Kartenanbieter zu Mapbox. Nur der Name der Kartenansicht und das Design ändern sich; der Inhalt wird gleich geschrieben.
category: provider
order: 3
---

Mit `@mapconductor/astro-for-mapbox` steht `MapboxMapView` zur Verfügung. Marker, Infoblasen und alles andere in der Karte schreiben Sie wie bei MapLibre.

```sh
npm install @mapconductor/astro-for-mapbox
```

Karten von Mapbox brauchen einen API-Schlüssel. Schreiben Sie ihn nicht ins Markdown, sondern als `PUBLIC_MAPBOX_ACCESS_TOKEN` in die `.env` der Website; der Build liest ihn von dort.
Der Schlüssel gelangt in den Browser. Beschränken Sie daher die Websites, die ihn nutzen dürfen, auf Ihre eigene Domain.

```sh
# .env (nicht ins Repository aufnehmen)
PUBLIC_MAPBOX_ACCESS_TOKEN=…
```

```mapconductor show-code
// Kartenansicht von Mapbox. Was in { } steht, erscheint auf dieser Karte
// Von anderen Anbietern unterscheiden sich nur dieser Name und mapDesign
MapboxMapView {
    // Anfangskamera: Mittelpunkt (Breite, Länge) und zoom (größer = näher)
    cameraPosition = MapCameraPosition(position = (35.6812, 139.7671), zoom = 14)
    // Kartendesign, gewählt aus MapboxMapDesign (Streets ist eine Straßenkarte)
    mapDesign = MapboxMapDesign.Streets

    // var ist ein Wert, den sich die Karte merkt. Hier der ausgewählte Marker
    // null heißt „nichts ausgewählt“. Ändert sich der Wert, wird die Karte neu gezeichnet
    var selected = null

    // Einen Marker (Nadel auf der Karte) platzieren
    Marker {
        id = "tokyo-station"  // Name des Markers, um ihn von anderer Stelle aus anzusprechen
        position = (35.6812, 139.7671)  // Position (Breite, Länge)
        // Standardnadel. fillColor ist die Füllfarbe als "#RRGGBB", label der Text in der Nadel
        icon = DefaultMarkerIcon(fillColor = "#e60012", label = "B")
        // Beim Klick auf den Marker. Der angeklickte Marker kommt als marker an,
        // er wird in selected gespeichert und gilt damit als „ausgewählt“
        onClick { marker -> selected = marker }
    }

    // Klick auf die Karte außerhalb eines Markers hebt die Auswahl auf
    onMapClick { selected = null }

    // Nur solange selected nicht null ist, erscheint die Infoblase darin auf der Karte
    if (selected != null) {
        // Infoblase
        InfoBubble {
            marker = selected  // An welchen Marker sie gehört
            // Inhalt der Infoblase. In { } steht Markdown (**…** ist fett)
            content { **Bahnhof Tokio** }
        }
    }
}
```

Auch `MapboxMapView2D` ist verfügbar.
