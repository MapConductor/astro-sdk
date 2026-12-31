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
MapLibreMapView {
    cameraPosition = MapCameraPosition(position = (35.6812, 139.7671), zoom = 15)
    mapDesign = MapLibreDesign.OsmBrightJa

    var selected = null

    ResetButton { position = "right top"; label = "Reset the map" }

    Marker {
        id = "station"
        position = (35.6812, 139.7671)
        draggable = true
        icon = DefaultMarkerIcon(label = "S")
        onClick { marker -> selected = marker }
    }

    onMapClick { selected = null }

    if (selected != null) {
        InfoBubble {
            marker = selected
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
document.getElementById('my-map').addEventListener('mc-reset', () => {
  // Undo what the script changed
});
```
