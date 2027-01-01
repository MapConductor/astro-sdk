---
title: Marker mit Bildern
description: Verwendet mit ImageIcon eine Bilddatei als Symbol eines Markers.
category: marker
order: 3
---

`ImageIcon` erhält das Bild, das der Marker verwenden soll.

- Ein Bild im selben Ordner wie das Markdown geben Sie mit einem relativen Pfad an, etwa `"./pin-red.png"`. Der Build liefert es als Datei der Website aus.
- Auch eine `https://`-URL ist möglich. Dann muss der Bildserver das Laden per CORS erlauben.
- Das Bild wird als Quadrat in der Größe `iconSize` gezeichnet. Bilder mit anderem Seitenverhältnis ergänzen Sie vorher mit transparentem Rand zu einem Quadrat.
- `anchor` legt fest, welcher Punkt des Bildes auf die Position auf der Karte fällt. Die Angabe ist ein Anteil an Breite und Höhe des Bildes; `Offset(0.5, 1.0)` ist die Mitte der Unterkante (die Spitze der Stecknadel).
- Mit `label` wird Text über das Bild gelegt.

Ein Klick auf die rote Stecknadel ändert nacheinander ihre Farbe.

```mapconductor show-code
// Kartenansicht von MapLibre
MapLibreMapView {
    // Anfangskamera: Mittelpunkt (Breite, Länge) und zoom (größer = näher)
    cameraPosition = MapCameraPosition(position = (35.6812, 139.7671), zoom = 14)
    // Helle Karte mit japanischen Ortsnamen
    mapDesign = MapLibreDesign.OsmBrightJa

    // Symbol des Markers am Bahnhof Tokio. Wird bei jedem Klick ersetzt, daher var
    // ImageIcon ist ein Bildsymbol. Das erste Argument ist die Bilddatei
    // (relativer Pfad ab diesem Dokument)
    // iconSize ist die Seitenlänge des Quadrats, in dem das Bild gezeichnet wird
    // (dp = Länge auf dem Bildschirm)
    // anchor ist der Bildpunkt, der auf die Position kommt. Anteil an Breite und Höhe;
    // Offset(0.5, 1.0) ist die Mitte der Unterkante (die Nadelspitze)
    var station = ImageIcon("./pin-red.png", iconSize = 48.dp, anchor = Offset(0.5, 1.0))
    // Merkt sich die aktuelle Farbe. Wechselt "red" → "blue" → "green"
    var color = "red"

    // Schaltfläche, die zum Anfangszustand (rote Nadel) zurückkehrt
    ResetButton {}

    // Marker am Bahnhof Tokio. Ein Klick ändert die Farbe
    Marker {
        id = "station"  // Name des Markers
        position = (35.6812, 139.7671)  // Position (Breite, Länge)
        icon = station  // Das Symbol aus der var oben verwenden
        // Beim Klick nach der aktuellen Farbe das Bild der nächsten Farbe einsetzen
        // == heißt „gleich“. Mit if / else if / else in drei Fälle aufteilen
        onClick {
            if (color == "red") {  // Rot wird zu Blau
                color = "blue"
                station = ImageIcon("./pin-blue.png", iconSize = 48.dp, anchor = Offset(0.5, 1.0))
            } else if (color == "blue") {  // Blau wird zu Grün
                color = "green"
                station = ImageIcon("./pin-green.png", iconSize = 48.dp, anchor = Offset(0.5, 1.0))
            } else {  // Sonst (Grün) wird zu Rot
                color = "red"
                station = ImageIcon("./pin-red.png", iconSize = 48.dp, anchor = Offset(0.5, 1.0))
            }
        }
    }
    // Marker am Kaiserpalast. Mit label erscheint Text über dem Bild
    // labelPosition ist die Lage der Beschriftung ("horizontal vertikal").
    // "center bottom" ist unter der Nadel
    Marker {
        position = (35.6852, 139.7528)
        icon = ImageIcon("./pin-blue.png", iconSize = 40.dp, anchor = Offset(0.5, 1.0), label = "Kaiserpalast", labelPosition = "center bottom")
    }
    // Marker in Ginza (grünes Bild)
    Marker {
        position = (35.6745, 139.7700)
        icon = ImageIcon("./pin-green.png", iconSize = 40.dp, anchor = Offset(0.5, 1.0), label = "Ginza", labelPosition = "center bottom")
    }
}
```
