---
title: Geodesic polygons
description: Draws the same triangle with straight edges (blue) and geodesic edges (orange). Click one to show its name.
category: shape
order: 2
---

Two triangles joining the same three points are drawn on top of each other: one with straight edges (blue), and one with geodesic edges (orange, `geodesic = true`).
Click one, and a bubble appears where you clicked.

```mapconductor show-code
// MapLibre map view
MapLibreMapView {
    // Initial camera: the center as (lat, lng) and zoom
    // zoom = 2 fits both sides of the Atlantic (0 is the whole world)
    cameraPosition = MapCameraPosition(position = (50.0, -20.0), zoom = 2)

    // Where a polygon was clicked. null (none) at first
    var clickedAt = null
    // The id of the clicked polygon
    var clickedPolygon = null

    // A polygon (blue). Its edges are straight lines on the map
    Polygon {
        id = "straight"  // The polygon's name
        // 3 points: London, New York and Reykjavik. Each is (lat, lng)
        points = [(51.4700, -0.4543), (40.6413, -73.7781), (64.1466, -21.9426)]
        fillColor = "#2563eb33"  // Fill. The last 33 in "#RRGGBBAA" is a faint opacity
        strokeColor = "#2563eb"  // Edge color
        strokeWidth = 3.dp  // Edge width (dp = length on screen)
        // When clicked. event.clicked is where, event.state is the clicked polygon
        onClick { event ->
            clickedAt = event.clicked
            clickedPolygon = event.state.id  // The id of the clicked polygon
        }
    }

    // A polygon (orange) with the same 3 points. Its edges are geodesics
    Polygon {
        id = "geodesic"  // The polygon's name
        points = [(51.4700, -0.4543), (40.6413, -73.7781), (64.1466, -21.9426)]
        geodesic = true  // Make the edges the shortest paths on the Earth (geodesics)
        fillColor = "#ea580c33"  // A faint orange fill
        strokeColor = "#ea580c"
        strokeWidth = 3.dp
        // When clicked, remember the place and id the same way
        onClick { event ->
            clickedAt = event.clicked
            clickedPolygon = event.state.id
        }
    }

    // Clicking where there is no polygon hides the bubble
    onMapClick { clickedAt = null }

    // If something was clicked, show the name of the clicked one in a bubble
    if (clickedAt != null) {
        if (clickedPolygon == "geodesic") {  // If it is the orange (geodesic) one
            // Info bubble, attached to a place rather than a marker
            InfoBubble {
                position = clickedAt  // Show it where it was clicked
                // Content is Markdown (**…** is bold)
                content { **Geodesic polygon** (orange) }
            }
        } else {  // Otherwise (the blue one)
            InfoBubble {
                position = clickedAt  // Show it where it was clicked
                content { **Straight polygon** (blue) }
            }
        }
    }
}
```

Where the two overlap, the one drawn on top is picked.
