---
title: Clicking a line
description: A geodesic line (red) and a straight line (blue). Click a line to place a marker of its color where you clicked.
category: shape
order: 1
---

Haneda → San Francisco → Honolulu is joined by a geodesic line (`geodesic = true`, red) and a straight line (blue).
A line's `onClick` receives information about the click (`event`). `event.clicked` is where you clicked, and `event.state` is the clicked line (`event.state.id` gives that line's `id`).

```mapconductor show-code
// MapLibre map view
MapLibreMapView {
    // Initial camera: the center as (lat, lng) and zoom (higher = closer)
    cameraPosition = MapCameraPosition(position = (35.5489, 139.7841), zoom = 4)

    // Where a line was clicked. null at first (not clicked yet)
    var clickedAt = null
    // The id of the clicked line
    var clickedLine = null

    // A geodesic polyline (red). Connects the points in points in order
    Polyline {
        id = "geodesic"  // The line's name. Used to tell which line was clicked
        // Haneda → San Francisco → Honolulu. Each point is (lat, lng)
        points = [(35.5494, 139.7798), (37.6213, -122.3790), (21.3187, -157.9225)]
        geodesic = true  // Connect the points by the shortest path on the Earth (a geodesic)
        strokeColor = Color.Red  // Line color
        strokeWidth = 4.dp  // Line width (dp = length on screen)
        // When the line is clicked. event carries information about the click
        // event.clicked is where, event.state is the clicked line
        onClick { event ->
            clickedAt = event.clicked
            clickedLine = event.state.id  // The id of the clicked line
        }
    }

    // A polyline (blue) joining the same 3 points with straight lines.
    // Without geodesic, lines are straight
    Polyline {
        id = "straight"  // The line's name
        points = [(35.5494, 139.7798), (37.6213, -122.3790), (21.3187, -157.9225)]
        strokeColor = Color.Blue  // Blue
        strokeWidth = 4.dp
        // When clicked, remember the place and id the same way
        onClick { event ->
            clickedAt = event.clicked
            clickedLine = event.state.id
        }
    }

    // Clicking where there is no line removes the placed marker
    onMapClick { clickedAt = null }

    // If a line was clicked, place a marker where it was clicked
    if (clickedAt != null) {
        // A red marker if the geodesic was clicked, otherwise a blue one
        // Written on one line, separated by ;. position gets the place in the var
        if (clickedLine == "geodesic") {
            Marker { id = "clicked"; position = clickedAt; icon = DefaultMarkerIcon(fillColor = Color.Red) }
        } else {
            Marker { id = "clicked"; position = clickedAt; icon = DefaultMarkerIcon(fillColor = Color.Blue) }
        }
    }
}
```

A geodesic is the shortest path on the Earth. On the map it looks like a curve bulging toward higher latitudes.
