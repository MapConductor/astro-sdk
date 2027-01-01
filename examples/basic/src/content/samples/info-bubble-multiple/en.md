---
title: Multiple bubbles
description: Attaches a bubble to each of three places. Markers open and close them, and clicking the map closes them all.
category: bubble
order: 3
---

Three places in San Francisco each get their own bubble. They all start open.
Each bubble has its own `var`, and `if` decides which ones are shown.

```mapconductor show-code
// MapLibre map view
MapLibreMapView {
    // Initial camera: the center as (lat, lng) and zoom (higher = closer)
    cameraPosition = MapCameraPosition(position = (37.7955, -122.4300), zoom = 12)

    // Each bubble gets its own var remembering whether it is open
    // true (open) / false (closed). All open at first
    var bridgeOpen = true
    var towerOpen = true
    var pierOpen = true

    // 1: Golden Gate Bridge
    Marker {
        id = "golden-gate-bridge"  // The marker's name. The InfoBubble below refers to it by this
        position = (37.8199, -122.4783)  // (lat, lng)
        icon = DefaultMarkerIcon(fillColor = "#dc2626", label = "1")  // A red pin with "1"
        // When clicked, toggle open/closed
        // If open, set it to false; if closed, set it to true
        onClick {
            if (bridgeOpen) { bridgeOpen = false } else { bridgeOpen = true }
        }
    }
    // 2: Coit Tower (clicking toggles towerOpen)
    Marker {
        id = "coit-tower"  // The marker's name
        position = (37.8024, -122.4058)
        icon = DefaultMarkerIcon(fillColor = "#2563eb", label = "2")
        onClick {
            if (towerOpen) { towerOpen = false } else { towerOpen = true }
        }
    }
    // 3: Pier 39 (clicking toggles pierOpen)
    Marker {
        id = "pier-39"  // The marker's name
        position = (37.8087, -122.4098)
        icon = DefaultMarkerIcon(fillColor = "#16a34a", label = "3")
        onClick {
            if (pierOpen) { pierOpen = false } else { pierOpen = true }
        }
    }

    // When the map is clicked anywhere but a marker, close them all
    // Changes made in one event cause only one redraw, all together
    onMapClick {
        bridgeOpen = false
        towerOpen = false
        pierOpen = false
    }

    // Show bubble 1 only while bridgeOpen is true
    if (bridgeOpen) {
        InfoBubble {
            marker = "golden-gate-bridge"  // Refer to the marker by its id (a string)
            // Content is Markdown (**…** is bold)
            content { **Golden Gate Bridge** }
        }
    }
    // Bubble 2
    if (towerOpen) {
        InfoBubble {
            marker = "coit-tower"
            content { **Coit Tower** }
        }
    }
    // Bubble 3
    if (pierOpen) {
        InfoBubble {
            marker = "pier-39"
            content { **Pier 39** }
        }
    }
}
```
