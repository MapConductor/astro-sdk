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
import mapconductor from '@mapconductor/astro-sdk/integration';

export default defineConfig({
  integrations: [mapconductor()],
});
```

Extensions such as GeoJSON and clustering are added when you use them, like `@mapconductor/astro-geojson` (each sample's page says which).

## 1. Place a map

Write the map view's name (`MapLibreMapView`), and set the first camera position and the design. Coordinates are `(latitude, longitude)`.

```mapconductor show-code
MapLibreMapView {
    cameraPosition = MapCameraPosition(position = (35.6812, 139.7671), zoom = 14)
    mapDesign = MapLibreDesign.OsmBrightJa
}
```

## 2. Place a marker

Write `Marker` inside the map's block. Use `icon` to change the pin's color and text.

```mapconductor show-code
MapLibreMapView {
    cameraPosition = MapCameraPosition(position = (35.6812, 139.7671), zoom = 14)
    mapDesign = MapLibreDesign.OsmBrightJa

    Marker {
        id = "tokyo-station"
        position = (35.6812, 139.7671)
        icon = DefaultMarkerIcon(fillColor = "#e60012", label = "S")
    }
}
```

## 3. Show a bubble on click

A `var` is a value the map remembers (here, which marker is selected).
Change the `var` in the marker's `onClick`, and the map is redrawn with a bubble. Click elsewhere on the map to close it.
The bubble's contents are written in Markdown.

```mapconductor show-code
MapLibreMapView {
    cameraPosition = MapCameraPosition(position = (35.6812, 139.7671), zoom = 14)
    mapDesign = MapLibreDesign.OsmBrightJa

    var selected = null

    Marker {
        id = "tokyo-station"
        position = (35.6812, 139.7671)
        icon = DefaultMarkerIcon(fillColor = "#e60012", label = "S")
        onClick { marker -> selected = marker }
    }

    onMapClick { selected = null }

    if (selected != null) {
        InfoBubble {
            marker = selected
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
MapLibreMapView {
    cameraPosition = MapCameraPosition(position = (35.6812, 139.7671), zoom = 14)
    mapDesign = MapLibreDesign.OsmBrightJa

    Circle {
        center = (35.6812, 139.7671)
        radiusMeters = 500
        fillColor = "#e6001222"
        strokeColor = "#e60012"
        strokeWidth = 2.dp
    }

    Polyline {
        points = [(35.6812, 139.7671), (35.6717, 139.7650), (35.6654, 139.7707)]
        strokeColor = Color.Blue
        strokeWidth = 4.dp
    }

    Marker {
        position = (35.6812, 139.7671)
        icon = DefaultMarkerIcon(fillColor = "#e60012", label = "S")
    }
}
```

The full syntax is in the samples on the left and in [MAP_DSL.md](https://github.com/MapConductor/astro-sdk/blob/main/MAP_DSL.md).
