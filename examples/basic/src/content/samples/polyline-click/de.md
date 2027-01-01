---
title: Linien anklicken
description: Eine geodätische Linie (rot) und eine gerade Linie (blau). Ein Klick auf eine Linie setzt an der angeklickten Stelle einen Marker in ihrer Farbe.
category: shape
order: 1
---

Haneda → San Francisco → Honolulu werden mit einer geodätischen Linie (`geodesic = true`, rot) und einer geraden Linie (blau) verbunden.
Das `onClick` einer Linie erhält die Informationen zum Klick (`event`). `event.clicked` ist die angeklickte Stelle, `event.state` die angeklickte Linie (über `event.state.id` erfahren Sie deren `id`).

```mapconductor show-code
// Kartenansicht von MapLibre
MapLibreMapView {
    // Anfangskamera: Mittelpunkt (Breite, Länge) und zoom (größer = näher)
    cameraPosition = MapCameraPosition(position = (35.5489, 139.7841), zoom = 4)

    // Wo die Linie angeklickt wurde. Anfangs null (noch nicht geklickt)
    var clickedAt = null
    // id der angeklickten Linie
    var clickedLine = null

    // Geodätischer Linienzug (rot). Verbindet die Punkte in points der Reihe nach
    Polyline {
        id = "geodesic"  // Name der Linie. Damit wird beim Klick unterschieden, welche es war
        // Haneda → San Francisco → Honolulu. Jeder Punkt als (Breite, Länge)
        points = [(35.5494, 139.7798), (37.6213, -122.3790), (21.3187, -157.9225)]
        geodesic = true  // Punkte auf dem kürzesten Weg auf der Erde (geodätische Linie) verbinden
        strokeColor = Color.Red  // Linienfarbe
        strokeWidth = 4.dp  // Linienbreite (dp = Länge auf dem Bildschirm)
        // Beim Klick auf die Linie. In event kommen die Angaben zum Klick an
        // event.clicked ist die Klickstelle, event.state die angeklickte Linie
        onClick { event ->
            clickedAt = event.clicked
            clickedLine = event.state.id  // id der angeklickten Linie
        }
    }

    // Linienzug (blau) mit geraden Linien zwischen denselben 3 Punkten.
    // Ohne geodesic ist die Linie gerade
    Polyline {
        id = "straight"  // Name der Linie
        points = [(35.5494, 139.7798), (37.6213, -122.3790), (21.3187, -157.9225)]
        strokeColor = Color.Blue  // Blau
        strokeWidth = 4.dp
        // Beim Klick ebenso Stelle und id merken
        onClick { event ->
            clickedAt = event.clicked
            clickedLine = event.state.id
        }
    }

    // Klick außerhalb der Linien entfernt den gesetzten Marker
    onMapClick { clickedAt = null }

    // Nach einem Klick auf eine Linie einen Marker an die Klickstelle setzen
    if (clickedAt != null) {
        // Roter Marker für die geodätische Linie, sonst ein blauer
        // Mit ; getrennt in einer Zeile. position erhält die Stelle aus der var
        if (clickedLine == "geodesic") {
            Marker { id = "clicked"; position = clickedAt; icon = DefaultMarkerIcon(fillColor = Color.Red) }
        } else {
            Marker { id = "clicked"; position = clickedAt; icon = DefaultMarkerIcon(fillColor = Color.Blue) }
        }
    }
}
```

Eine geodätische Linie ist der kürzeste Weg auf der Erdoberfläche. Auf der Karte erscheint sie als Kurve, die sich zu höheren Breiten hin wölbt.
