---
title: Writing a var from a script
description: Rewrites the map's var from the page's script to drive a bus around. Click the bus to stop it.
category: script
order: 2
---

A block's `var` can be read and written from the page's script with `getMapScript("map id").vars` (in a script that runs before the map starts, use `await whenMapScript("map id")`).
Writing one makes the block evaluate again, and the map is redrawn. Use it when you want time or outside data to drive the map.

Here the script writes `busAt` every 0.2 seconds to drive the bus around the loop. Click the bus to toggle `running` and stop it.

```mapconductor show-code
// MapLibre map view
MapLibreMapView {
    // The map view's name. The page script refers to this map with
    // whenMapScript("bus-map") and reads and writes the vars below
    id = "bus-map"
    // Initial camera: the center as (lat, lng) and zoom (higher = closer)
    cameraPosition = MapCameraPosition(position = (35.6735, 139.7713), zoom = 14)
    // A bright map with place names in Japanese
    mapDesign = MapLibreDesign.OsmBrightJa

    // Where the bus is (lat, lng). The script rewrites it every 0.2 seconds
    // Each rewrite redraws the map, so the bus moves
    var busAt = (35.6812, 139.7671)
    // Whether it is running. The script advances busAt only while this is true
    var running = true

    // The bus route. The last point equals the first, so it loops around
    Polyline {
        points = [(35.6812, 139.7671), (35.6717, 139.7650), (35.6654, 139.7707), (35.6702, 139.7796), (35.6812, 139.7671)]
        strokeColor = "#f59e0b"  // Line color ("#RRGGBB")
        strokeWidth = 4.dp  // Line width (dp = length on screen)
    }

    // The bus marker
    Marker {
        id = "bus"  // The marker's name
        position = busAt  // Bind the position to the var → it moves when busAt changes
        icon = DefaultMarkerIcon(fillColor = "#f59e0b", label = "🚌")  // A bus emoji in the pin
        // When clicked, toggle between running and stopped
        onClick {
            if (running) { running = false } else { running = true }
        }
    }
}
```

These three lines are the heart of the script (`script.ts`).

```ts
// Wait for the bus-map map to start, and get its container of vars (vars)
const { vars } = await whenMapScript('bus-map');
// Repeat every 200 milliseconds (0.2 seconds)
setInterval(() => {
  // Only while running, compute the bus position from the time and write it to busAt
  // Writing it re-evaluates the DSL block, and the marker moves
  if (vars.running) vars.busAt = positionAt(performance.now());
}, 200);
```

`positionAt` works out the position between stops from the time (calculation is the script's job: the DSL has no calculations in it).
