---
title: Geodätisches Polygon
description: Zeichnet dasselbe Dreieck mit geraden Seiten (blau) und mit geodätischen Seiten (orange). Ein Klick zeigt seinen Namen.
category: shape
order: 2
---

Zwei Dreiecke über dieselben drei Punkte werden übereinandergelegt: eines mit geraden Seiten (blau) und eines mit geodätischen Seiten (orange, `geodesic = true`).
Ein Klick öffnet an der angeklickten Stelle eine Infoblase.

```mapconductor show-code
// Kartenansicht von MapLibre
MapLibreMapView {
    // Anfangskamera: Mittelpunkt (Breite, Länge) und zoom
    // zoom = 2 zeigt beide Seiten des Atlantiks (0 ist die ganze Welt)
    cameraPosition = MapCameraPosition(position = (50.0, -20.0), zoom = 2)

    // Wo das Polygon angeklickt wurde. Anfangs null (nichts)
    var clickedAt = null
    // id des angeklickten Polygons
    var clickedPolygon = null

    // Polygon (blau). Die Kanten sind gerade Linien auf der Karte
    Polygon {
        id = "straight"  // Name des Polygons
        // Drei Punkte: London, New York, Reykjavík. Jeder als (Breite, Länge)
        points = [(51.4700, -0.4543), (40.6413, -73.7781), (64.1466, -21.9426)]
        fillColor = "#2563eb33"  // Füllung. 33 am Ende von "#RRGGBBAA" ist geringe Deckkraft
        strokeColor = "#2563eb"  // Farbe der Kanten
        strokeWidth = 3.dp  // Breite der Kanten (dp = Länge auf dem Bildschirm)
        // Beim Klick. event.clicked ist die Klickstelle, event.state das Polygon
        onClick { event ->
            clickedAt = event.clicked
            clickedPolygon = event.state.id  // id des angeklickten Polygons
        }
    }

    // Polygon aus denselben 3 Punkten (orange). Hier sind die Kanten geodätisch
    Polygon {
        id = "geodesic"  // Name des Polygons
        points = [(51.4700, -0.4543), (40.6413, -73.7781), (64.1466, -21.9426)]
        geodesic = true  // Kanten als kürzester Weg auf der Erde (geodätische Linie)
        fillColor = "#ea580c33"  // Blasse orange Füllung
        strokeColor = "#ea580c"
        strokeWidth = 3.dp
        // Beim Klick ebenso Stelle und id merken
        onClick { event ->
            clickedAt = event.clicked
            clickedPolygon = event.state.id
        }
    }

    // Klick außerhalb der Polygone blendet die Infoblase aus
    onMapClick { clickedAt = null }

    // Nach einem Klick den Namen des angeklickten Polygons in einer Infoblase zeigen
    if (clickedAt != null) {
        if (clickedPolygon == "geodesic") {  // Beim orangen (geodätischen)
            // Infoblase. Sie hängt an einer Stelle statt an einem Marker
            InfoBubble {
                position = clickedAt  // An der Klickstelle zeigen
                // Inhalt ist Markdown (**…** ist fett)
                content { **Geodätisches Polygon** (orange) }
            }
        } else {  // Sonst (beim blauen)
            InfoBubble {
                position = clickedAt  // An der Klickstelle zeigen
                content { **Gerades Polygon** (blau) }
            }
        }
    }
}
```

Klicken Sie auf eine Stelle, an der sich beide überlagern, wird das obere ausgewählt.
