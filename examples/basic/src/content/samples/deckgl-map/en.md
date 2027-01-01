---
title: deck.gl
description: Switches the map provider to deck.gl. Only the map view's name and design change; what goes inside is written the same way.
category: provider
order: 12
---

Install `@mapconductor/astro-for-deckgl` to use `DeckGLMapView`. Markers, bubbles and everything else inside the map are written the same way as for MapLibre.

```sh
npm install @mapconductor/astro-for-deckgl
```

No API key is needed.

```mapconductor show-code
// deck.gl map view. What you write inside { } goes on this map
// Only this name and mapDesign differ from other providers
DeckGLMapView {
    // Initial camera: the center as (lat, lng) and zoom (higher = closer)
    cameraPosition = MapCameraPosition(position = (35.6812, 139.7671), zoom = 14)
    // Map design, chosen from DeckGLDesign (Standard is the standard look)
    mapDesign = DeckGLDesign.Standard

    // A var is a value the map remembers. Here, the selected marker
    // null means "nothing selected". When the value changes, the map redraws
    var selected = null

    // Place one marker (a pin on the map)
    Marker {
        id = "tokyo-station"  // The marker's name. Used to refer to it from elsewhere
        position = (35.6812, 139.7671)  // Where to place it (lat, lng)
        // Standard pin. fillColor is the "#RRGGBB" fill, label is the text in the pin
        icon = DefaultMarkerIcon(fillColor = "#e60012", label = "S")
        // When the marker is clicked, the clicked marker arrives as marker;
        // put it into selected to make it "selected"
        onClick { marker -> selected = marker }
    }

    // When the map is clicked anywhere but a marker, clear the selection
    onMapClick { selected = null }

    // Only while selected is not null does the bubble inside appear on the map
    if (selected != null) {
        // Info bubble
        InfoBubble {
            marker = selected  // Which marker to attach it to
            // Bubble content. Inside { } is Markdown (**…** is bold)
            content { **Tokyo Station** }
        }
    }
}
```
