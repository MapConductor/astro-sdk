---
title: Bild auf den Boden legen
description: Legt ein Luftbild auf den Boden, festgelegt durch zwei Ecken (Südwest und Nordost).
category: layer
order: 2
---

`GroundImage` legt ein Bild in ein Rechteck (`bounds`) auf der Karte. Relative Pfade in `imageUrl` werden vom Speicherort dieses Dokuments aus aufgelöst.
Hier wird ein Luftbild der University of Eswatini aufgelegt und sein Rahmen mit einer Linie umrandet.

```mapconductor show-code
MapLibreMapView {
    cameraPosition = MapCameraPosition(position = (-26.4792, 31.3062), zoom = 15)

    GroundImage {
        bounds = GeoRectBounds(southWest = (-26.484901, 31.299598), northEast = (-26.473569, 31.312881))
        imageUrl = "./university_of_eswatini.png"
        opacity = 1.0
    }

    Polyline {
        points = [(-26.473569, 31.312881), (-26.473569, 31.299598), (-26.484901, 31.299598), (-26.484901, 31.312881), (-26.473569, 31.312881)]
        strokeColor = "#ff0000"
        strokeWidth = 2.dp
    }
}
```
