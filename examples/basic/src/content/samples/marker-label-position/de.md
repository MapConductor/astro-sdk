---
title: Position der Marker-Beschriftung
description: Platziert mit labelPosition von DefaultMarkerIcon die Beschriftung oberhalb, unterhalb, links oder rechts der Stecknadel.
category: marker
order: 2
---

`labelPosition` von `DefaultMarkerIcon` gibt die Position der Beschriftung mit zwei Wörtern an: `"horizontal vertikal"`.
Horizontal ist `left` / `center` / `right`, vertikal `top` / `center` / `bottom`.
Rund um die Shinshu-Universität (Matsumoto) sind alle neun Varianten angeordnet.

```mapconductor show-code
MapLibreMapView {
    cameraPosition = MapCameraPosition(position = (36.2526, 137.9828), zoom = 14)
    mapDesign = MapLibreDesign.OsmBrightJa

    Marker { position = (36.2566, 137.9758); icon = DefaultMarkerIcon(label = "left top", labelPosition = "left top") }
    Marker { position = (36.2566, 137.9828); icon = DefaultMarkerIcon(label = "center top", labelPosition = "center top") }
    Marker { position = (36.2566, 137.9898); icon = DefaultMarkerIcon(label = "right top", labelPosition = "right top") }
    Marker { position = (36.2526, 137.9758); icon = DefaultMarkerIcon(label = "left center", labelPosition = "left center") }
    Marker { position = (36.2526, 137.9828); icon = DefaultMarkerIcon(label = "S", labelPosition = "center center") }
    Marker { position = (36.2526, 137.9898); icon = DefaultMarkerIcon(label = "right center", labelPosition = "right center") }
    Marker { position = (36.2486, 137.9758); icon = DefaultMarkerIcon(label = "left bottom", labelPosition = "left bottom") }
    Marker { position = (36.2486, 137.9828); icon = DefaultMarkerIcon(label = "center bottom", labelPosition = "center bottom") }
    Marker { position = (36.2486, 137.9898); icon = DefaultMarkerIcon(label = "right bottom", labelPosition = "right bottom") }
}
```

Nur bei `"center center"` (Standard) steht die Beschriftung innerhalb der Stecknadel. Innen passen etwa ein bis zwei Zeichen.
