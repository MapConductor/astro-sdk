---
title: Marker label position
description: Places the label above, below, left or right of the pin with DefaultMarkerIcon's labelPosition.
category: marker
order: 2
---

`DefaultMarkerIcon`'s `labelPosition` sets where the label goes, in two words: `"horizontal vertical"`.
Horizontal is `left` / `center` / `right`, and vertical is `top` / `center` / `bottom`.
The nine combinations are laid out around Shinshu University (Matsumoto).

```mapconductor show-code
// MapLibre map view
MapLibreMapView {
    // Initial camera: the center as (lat, lng) and zoom (higher = closer)
    cameraPosition = MapCameraPosition(position = (36.2526, 137.9828), zoom = 14)
    // A bright map with place names in Japanese
    mapDesign = MapLibreDesign.OsmBrightJa

    // Markers in 3 rows × 3 columns. Separate with ; to write each on one line
    // labelPosition is where the label goes, two words: "horizontal vertical"
    // (horizontal: left / center / right, vertical: top / center / bottom)
    // Top row: labels above the pin (top)
    Marker { position = (36.2566, 137.9758); icon = DefaultMarkerIcon(label = "left top", labelPosition = "left top") }
    Marker { position = (36.2566, 137.9828); icon = DefaultMarkerIcon(label = "center top", labelPosition = "center top") }
    Marker { position = (36.2566, 137.9898); icon = DefaultMarkerIcon(label = "right top", labelPosition = "right top") }
    // Middle row: vertical is center. Only "center center" (the default)
    // puts the label inside the pin
    Marker { position = (36.2526, 137.9758); icon = DefaultMarkerIcon(label = "left center", labelPosition = "left center") }
    Marker { position = (36.2526, 137.9828); icon = DefaultMarkerIcon(label = "S", labelPosition = "center center") }
    Marker { position = (36.2526, 137.9898); icon = DefaultMarkerIcon(label = "right center", labelPosition = "right center") }
    // Bottom row: labels below the pin (bottom)
    Marker { position = (36.2486, 137.9758); icon = DefaultMarkerIcon(label = "left bottom", labelPosition = "left bottom") }
    Marker { position = (36.2486, 137.9828); icon = DefaultMarkerIcon(label = "center bottom", labelPosition = "center bottom") }
    Marker { position = (36.2486, 137.9898); icon = DefaultMarkerIcon(label = "right bottom", labelPosition = "right bottom") }
}
```

Only with `"center center"` (the default) does the label go inside the pin. Aim for 1–2 characters for text inside it.
