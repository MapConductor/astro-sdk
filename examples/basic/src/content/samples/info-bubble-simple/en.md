---
title: Bubble basics
description: Attaches a text-only bubble to a marker. It starts open, the marker opens it, and the map closes it.
category: bubble
order: 1
---

Place one marker in San Francisco and attach a text-only bubble. The bubble is open from the start.
If the initial value of `var selected` is the marker's `id` (a string), the bubble starts open.

```mapconductor show-code
// MapLibre map view. Write what goes on it inside { }
MapLibreMapView {
    // Where to show first and how far zoomed in (the camera's initial position)
    // position is the map center (lat, lng). North and east are positive,
    // south and west negative
    // zoom 0 shows the whole world; each +1 doubles the scale
    // Here, 10, which fits the whole city of San Francisco
    cameraPosition = MapCameraPosition(position = (37.7749, -122.4194), zoom = 10)

    // A var is a value the map remembers. Here, the marker whose bubble is open
    // An initial value that is a marker id (a string) starts with that marker selected
    // → the bubble is open from the start
    var selected = "simple-text-bubble"

    // A button that puts the map back the way it is written (shown at the top right)
    ResetButton {}

    // A marker (pin)
    Marker {
        id = "simple-text-bubble"  // The marker's name, the same as the var's initial value above
        position = (37.7749, -122.4194)  // Where to place it (lat, lng). West longitude is negative
        // Standard pin. fillColor is the fill ("#RRGGBB"), label the text in the pin,
        // labelTextColor is the color of that text
        icon = DefaultMarkerIcon(fillColor = "#2563eb", label = "SF", labelTextColor = Color.White)
        // When the marker is clicked, put the clicked marker (marker) into selected
        onClick { marker -> selected = marker }
    }

    // When the map is clicked anywhere but a marker, set it to null → the bubble closes
    onMapClick { selected = null }

    // Only while selected is not null does the InfoBubble inside appear on the map
    if (selected != null) {
        // Info bubble
        InfoBubble {
            marker = selected  // Which marker to attach it to
            // Bubble content. Inside { } is Markdown; a short one fits on one line
            content { San Francisco - The Golden Gate City }
        }
    }
}
```

- Click the marker to open the bubble.
- Click elsewhere on the map to close it.

## Reading the code

The code below the map is the Markdown code block that wrote this map.

- `var selected` remembers which marker's bubble is open. When the value changes, the map is redrawn.
- `onClick { marker -> selected = marker }` stores the clicked marker, and `onMapClick { selected = null }` clears it.
- The `InfoBubble` inside `if (selected != null)` is on the map only while `selected` is not empty.
