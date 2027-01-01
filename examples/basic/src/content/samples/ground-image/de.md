---
title: Bild auf den Boden legen
description: Legt ein Luftbild auf den Boden, festgelegt durch zwei Ecken (Südwest und Nordost).
category: layer
order: 2
---

`GroundImage` legt ein Bild in ein Rechteck (`bounds`) auf der Karte. Relative Pfade in `imageUrl` werden vom Speicherort dieses Dokuments aus aufgelöst.
Hier wird ein Luftbild der University of Eswatini aufgelegt und sein Rahmen mit einer Linie umrandet.

```mapconductor show-code
// Kartenansicht von MapLibre
MapLibreMapView {
    // Anfangskamera: Mittelpunkt (Breite, Länge) und zoom (größer = näher)
    // Rund um die Universität von Eswatini. Südliche Breite, daher negativ
    cameraPosition = MapCameraPosition(position = (-26.4792, 31.3062), zoom = 15)

    // Ein Bild auf ein Rechteck am Boden legen
    GroundImage {
        // Bereich: die Ecken Südwest (southWest) und Nordost (northEast) als (Breite, Länge)
        bounds = GeoRectBounds(southWest = (-26.484901, 31.299598), northEast = (-26.473569, 31.312881))
        imageUrl = "./university_of_eswatini.png"  // Das Bild. Relativer Pfad ab diesem Dokument
        opacity = 1.0  // Deckkraft (0–1). 1.0 ist gar nicht durchsichtig
    }

    // Den Rahmen des Bildes mit einer roten Linie umgeben
    Polyline {
        // Die vier Ecken der Reihe nach, zum Schluss zurück zum Anfangspunkt
        points = [(-26.473569, 31.312881), (-26.473569, 31.299598), (-26.484901, 31.299598), (-26.484901, 31.312881), (-26.473569, 31.312881)]
        strokeColor = "#ff0000"  // Rot ("#RRGGBB")
        strokeWidth = 2.dp  // Linienbreite (dp = Länge auf dem Bildschirm)
    }
}
```
