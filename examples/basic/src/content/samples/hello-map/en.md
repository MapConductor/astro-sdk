---
title: Your first map
description: Write a map in a Markdown code block. We build it in four steps, from the map to markers to a bubble.
category: start
order: 1
---

In MapConductor for Astro, a ```` ```mapconductor ```` code block in your Markdown becomes a map.
Below each step's map is the code block that wrote it.
You don't need to write JavaScript. The names of elements and properties are the same as in the other versions of MapConductor (Android, iOS, React), so what you learn carries over as it is.

## 0. Setup

Install MapConductor itself (`@mapconductor/astro-sdk`) and a map provider (for MapLibre,
`@mapconductor/astro-for-maplibre`) in your Astro project. The map library (`maplibre-gl`) comes with the provider.

```sh
npm install @mapconductor/astro-sdk @mapconductor/astro-for-maplibre
```

Add one line for the integration to `astro.config.mjs`. With that, ```` ```mapconductor ```` code blocks become maps.
The providers and extension packages you install are found automatically, so there is nothing else to add.

```js
import { defineConfig } from 'astro/config';
// The MapConductor integration (turns mapconductor code blocks into maps)
import mapconductor from '@mapconductor/astro-sdk/integration';

export default defineConfig({
  // Just add this one line. Installed providers and extensions are found automatically
  integrations: [mapconductor()],
});
```

Extensions such as GeoJSON and clustering are added when you use them, like `@mapconductor/astro-geojson` (each sample's page says which).

## 1. Place a map

Write the map view's name (`MapLibreMapView`), and set the first camera position and the design. Coordinates are `(latitude, longitude)`.

```mapconductor show-code
// A map view. Its name picks the provider (the library that draws the map)
// Here, MapLibre. Inside { }, write this map's settings and what goes on it
MapLibreMapView {
    // Where to show first and how far zoomed in (the camera's initial position)
    // position is the map center (lat, lng). North and east are positive,
    // south and west negative
    // zoom 0 shows the whole world; each +1 doubles the scale
    // Here, centered on Tokyo Station at 14, where you can see the streets
    cameraPosition = MapCameraPosition(position = (35.6812, 139.7671), zoom = 14)
    // Map design (its look). OsmBrightJa is a bright map with place names in Japanese
    mapDesign = MapLibreDesign.OsmBrightJa
}
```

## 2. Place a marker

Write `Marker` inside the map's block. Use `icon` to change the pin's color and text.

```mapconductor show-code
// MapLibre map view
MapLibreMapView {
    // Initial camera: the center as (lat, lng) and zoom (higher = closer)
    cameraPosition = MapCameraPosition(position = (35.6812, 139.7671), zoom = 14)
    // Map design (a bright map with place names in Japanese)
    mapDesign = MapLibreDesign.OsmBrightJa

    // Place a marker (pin) inside the map view
    Marker {
        id = "tokyo-station"  // The marker's name (used to refer to it from elsewhere)
        position = (35.6812, 139.7671)  // Where to place it (lat, lng)
        // What the pin looks like. DefaultMarkerIcon is the standard pin
        // fillColor is the fill color ("#RRGGBB" hex), label is the text in the pin
        icon = DefaultMarkerIcon(fillColor = "#e60012", label = "S")
    }
}
```

## 3. Show a bubble on click

A `var` is a value the map remembers (here, which marker is selected).
Change the `var` in the marker's `onClick`, and the map is redrawn with a bubble. Click elsewhere on the map to close it.
The bubble's contents are written in Markdown.

```mapconductor show-code
// MapLibre map view
MapLibreMapView {
    // Initial camera: the center as (lat, lng) and zoom (higher = closer)
    cameraPosition = MapCameraPosition(position = (35.6812, 139.7671), zoom = 14)
    // Map design (a bright map with place names in Japanese)
    mapDesign = MapLibreDesign.OsmBrightJa

    // A var is a value the map remembers (a variable). Here, the selected marker
    // null at first (nothing selected). When the value changes, the map redraws
    var selected = null

    // Marker for Tokyo Station
    Marker {
        id = "tokyo-station"  // The marker's name
        position = (35.6812, 139.7671)  // Where to place it (lat, lng)
        // A red standard pin with the letter "S"
        icon = DefaultMarkerIcon(fillColor = "#e60012", label = "S")
        // What to do when the marker is clicked
        // The clicked marker arrives as marker; put it into selected
        onClick { marker -> selected = marker }
    }

    // What to do when the map is clicked anywhere but a marker
    // Set selected back to null → the if below no longer holds, so the bubble goes away
    onMapClick { selected = null }

    // Elements inside an if are on the map only while the condition holds
    // != means "not equal". If selected is not null, show the bubble
    if (selected != null) {
        // Info bubble (a box of text attached to a marker or a place)
        InfoBubble {
            marker = selected  // Which marker to attach it to
            // Bubble content. Write it in Markdown inside { } (**…** is bold)
            // Everything in it is shown as is, so you can't write comments there
            content {
                **Tokyo Station**

                A red-brick station building that opened in 1914.
            }
        }
    }
}
```

## 4. Add shapes

Circles (`Circle`) and lines (`Polyline`) are written the same way. Lengths take a unit, as in `2.dp`.

```mapconductor show-code
// MapLibre map view
MapLibreMapView {
    // Initial camera: the center as (lat, lng) and zoom (higher = closer)
    cameraPosition = MapCameraPosition(position = (35.6812, 139.7671), zoom = 14)
    // Map design (a bright map with place names in Japanese)
    mapDesign = MapLibreDesign.OsmBrightJa

    // A circle, defined by a center and a radius
    Circle {
        center = (35.6812, 139.7671)  // Center (lat, lng)
        radiusMeters = 500  // Radius (m), the real length on the ground
        // Fill color. The last 2 digits of "#RRGGBBAA" are opacity
        // (00 is transparent, ff opaque; 22 is very faint)
        fillColor = "#e6001222"
        strokeColor = "#e60012"  // Border color
        strokeWidth = 2.dp  // Border width. dp is a unit of length on screen
    }

    // A polyline. Connects the points in points in order
    Polyline {
        // [ ] is a list of points, each (lat, lng): 3 points south from Tokyo Station
        points = [(35.6812, 139.7671), (35.6717, 139.7650), (35.6654, 139.7707)]
        strokeColor = Color.Blue  // Line color. Named colors such as Color.Blue also work
        strokeWidth = 4.dp  // Line width (dp)
    }

    // Markers can go on the same map too. If you omit id, one is assigned
    Marker {
        position = (35.6812, 139.7671)  // Where to place it (lat, lng)
        icon = DefaultMarkerIcon(fillColor = "#e60012", label = "S")  // A red standard pin
    }
}
```

The full syntax is in the samples on the left and in [MAP_DSL.md](https://github.com/MapConductor/astro-sdk/blob/main/MAP_DSL.md).
