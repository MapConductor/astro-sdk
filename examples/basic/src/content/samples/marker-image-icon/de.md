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
MapLibreMapView {
    cameraPosition = MapCameraPosition(position = (35.6812, 139.7671), zoom = 14)
    mapDesign = MapLibreDesign.OsmBrightJa

    var station = ImageIcon("./pin-red.png", iconSize = 48.dp, anchor = Offset(0.5, 1.0))
    var color = "red"

    ResetButton {}

    Marker {
        id = "station"
        position = (35.6812, 139.7671)
        icon = station
        onClick {
            if (color == "red") {
                color = "blue"
                station = ImageIcon("./pin-blue.png", iconSize = 48.dp, anchor = Offset(0.5, 1.0))
            } else if (color == "blue") {
                color = "green"
                station = ImageIcon("./pin-green.png", iconSize = 48.dp, anchor = Offset(0.5, 1.0))
            } else {
                color = "red"
                station = ImageIcon("./pin-red.png", iconSize = 48.dp, anchor = Offset(0.5, 1.0))
            }
        }
    }
    Marker {
        position = (35.6852, 139.7528)
        icon = ImageIcon("./pin-blue.png", iconSize = 40.dp, anchor = Offset(0.5, 1.0), label = "Kaiserpalast", labelPosition = "center bottom")
    }
    Marker {
        position = (35.6745, 139.7700)
        icon = ImageIcon("./pin-green.png", iconSize = 40.dp, anchor = Offset(0.5, 1.0), label = "Ginza", labelPosition = "center bottom")
    }
}
```
