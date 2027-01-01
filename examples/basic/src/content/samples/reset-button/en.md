---
title: Resetting the map
description: Places a button with ResetButton that returns a map changed by the reader to the state written in the document.
category: start
order: 3
---

A map in a document drifts away from the state it was written in as readers move it and click on it.
Place a `ResetButton`, and a round-arrow button appears on the map. Click it, and the map returns to the state written in the document.

These are reset:

- The camera (the position, zoom, bearing and tilt written in `cameraPosition`)
- The map's design (`mapDesign`)
- Every `var` (they return to their declared values, so bubbles shown and hidden with `if` go back as well)
- Element properties (a marker you dragged returns to its written position too)

On the map below, drag the marker, click it to open the bubble, or move the map, and then click the button at the top right.

```mapconductor show-code
// MapLibre map view
MapLibreMapView {
    // Initial camera: the center as (lat, lng) and zoom (higher = closer)
    // Resetting goes back to this camera
    cameraPosition = MapCameraPosition(position = (35.6812, 139.7671), zoom = 15)
    // Map design. Resetting goes back to this
    mapDesign = MapLibreDesign.OsmBrightJa

    // Remembers the selected marker. null (none) at first
    // Resetting puts every var back to the value written here
    var selected = null

    // A round-arrow button that puts the map back the way the document writes it
    // position is where to put it (two words, "horizontal vertical");
    // label is its description and spoken name
    // Separate with ; to write several properties on one line
    ResetButton { position = "right top"; label = "Reset the map" }

    // Marker for Tokyo Station
    Marker {
        id = "station"  // The marker's name
        position = (35.6812, 139.7671)  // Where to place it (lat, lng). Resetting puts it back here
        draggable = true  // When true, it can be dragged with a finger or mouse
        icon = DefaultMarkerIcon(label = "S")  // The standard pin with the letter "S"
        // Put the clicked marker into selected
        onClick { marker -> selected = marker }
    }

    // Clicking elsewhere on the map clears the selection
    onMapClick { selected = null }

    // Show the bubble only while selected is not null
    if (selected != null) {
        // Info bubble
        InfoBubble {
            marker = selected  // Attach it to the selected marker
            // Bubble content (Markdown; the text after — is part of it too)
            content { **Tokyo Station** — even if you drag it, the button puts it back where it was. }
        }
    }
}
```

## Where the button goes

Write `position` in two words: `"horizontal vertical"`. Horizontal is `left` / `center` / `right`, and vertical is `top` / `center` / `bottom` (the default is `"right top"`).
Some map providers already show buttons such as zoom in a corner (ArcGIS at the top left). Pick a spot that doesn't overlap them.
In the bottom row (`bottom`), the button sits above the attribution line.

`label` is the tooltip shown when you hover over the button, and the name screen readers read out (the default is `"Reset the map"`).

## From the page's script

The button calls the map view's `reset()`, and then sends an `mc-reset` event to the map view.
Things a `<script>` added to the map can listen for this event and reset themselves.

```js
// Attach a handler for the reset notice (mc-reset) to the map view element
// (id my-map)
// Called after the button is clicked and the map has been put back
document.getElementById('my-map').addEventListener('mc-reset', () => {
  // Undo what the script changed
});
```
