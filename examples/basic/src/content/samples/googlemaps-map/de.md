---
title: Google Maps
description: Wechselt den Kartenanbieter zu Google Maps. Nur der Name der Kartenansicht und das Design ändern sich; der Inhalt wird gleich geschrieben.
category: provider
order: 2
---

Mit `@mapconductor/astro-for-googlemaps` steht `GoogleMapView` zur Verfügung. Marker, Infoblasen und alles andere in der Karte schreiben Sie wie bei MapLibre.

```sh
npm install @mapconductor/astro-for-googlemaps
```

Karten von Google Maps brauchen einen API-Schlüssel. Schreiben Sie ihn nicht ins Markdown, sondern als `PUBLIC_GOOGLE_MAPS_API_KEY` in die `.env` der Website; der Build liest ihn von dort.
Der Schlüssel gelangt in den Browser. Beschränken Sie daher die Websites, die ihn nutzen dürfen, auf Ihre eigene Domain.

```sh
# .env (nicht ins Repository aufnehmen)
PUBLIC_GOOGLE_MAPS_API_KEY=…
```

```mapconductor show-code
// Kartenansicht von Google Maps. Was in { } steht, erscheint auf dieser Karte
// Von anderen Anbietern unterscheiden sich nur dieser Name und mapDesign
GoogleMapView {
    // Anfangskamera: Mittelpunkt (Breite, Länge) und zoom (größer = näher)
    cameraPosition = MapCameraPosition(position = (35.6812, 139.7671), zoom = 14)
    // Kartendesign, gewählt aus GoogleMapDesign (Normal ist die Standard-Straßenkarte)
    mapDesign = GoogleMapDesign.Normal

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

Auch `GoogleMapView2D` ist verfügbar.
