---
title: Earthquakes worldwide (clicking features)
description: Earthquakes of magnitude 4.5 or more in the last 30 days. Click a dot to show that earthquake's magnitude, place and time in a bubble.
category: extension
order: 2
---

The earthquake GeoJSON published by the U.S. Geological Survey (USGS) is drawn on the map as red dots.
You can see that most of the dots line up along the plate boundaries around the Pacific.

When you click a dot, that earthquake's data reaches `onClick`. `feature` is the clicked earthquake (one GeoJSON feature), and `position` is where you clicked.
Here the clicked earthquake goes into `var quake`, and the bubble's text shows its contents with `{{ quake.properties.mag }}` and so on.

```mapconductor show-code
// MapLibre flat (2D) map view. Shows the whole world as one map
MapLibreMapView2D {
    // Initial camera: the center as (lat, lng) and zoom
    // zoom = 1.3 fits nearly the whole world, centered on the Pacific.
    // Fractions are allowed
    cameraPosition = MapCameraPosition(position = (15.0, 160.0), zoom = 1.3)
    // A muted map with place names in Japanese
    mapDesign = MapLibreDesign.MapTilerBasicJa

    // The clicked earthquake (one GeoJSON feature). null at first
    var quake = null
    // Where it was clicked. Used as the position of the bubble
    var clickedAt = null

    // A layer that loads and draws a GeoJSON file (astro-geojson)
    GeoJSONLayer {
        source = "./earthquakes.geojson"  // Earthquake GeoJSON, relative to this document
        fillColor = "#dc2626cc"  // Point fill ("#RRGGBBAA"; cc is fairly opaque)
        strokeColor = Color.White  // Point border color
        strokeWidth = 1  // Border width (px on screen)
        pointRadius = 4  // Point radius (px on screen)
        // When a point is clicked. It takes 2 arguments:
        // feature is the clicked earthquake (one GeoJSON feature), position is where
        onClick { feature, position ->
            quake = feature
            clickedAt = position
        }
    }

    // Called only when no point was hit. Hides the bubble
    onMapClick { clickedAt = null }

    // If something was clicked, show the bubble
    if (clickedAt != null) {
        // Info bubble, attached to a place rather than a marker
        InfoBubble {
            position = clickedAt  // Show it where it was clicked
            // Content is Markdown. {{ … }} is replaced with the var's value
            // quake.properties.mag is mag (magnitude) in the GeoJSON's properties
            // <br> is a line break
            content {
                **Magnitude {{ quake.properties.mag }}**

                {{ quake.properties.place }}<br>
                {{ quake.properties.date }} · depth {{ quake.properties.depth }} km
            }
        }
    }
}
```

## Showing values in a bubble

Write `{{ variable }}` in the bubble's text, and that variable's value goes there. Follow it with `.` to read the GeoJSON attributes (`properties`) too.
When the value changes, the bubble's text changes. You can't write calculations or functions: the value is shown as it is.

- Click a dot, and a bubble for that earthquake appears.
- Click another dot, and the bubble moves there, and its contents change to that earthquake.
- Click where there is no dot, and it closes (`onMapClick` is called only when the click hits no dot).

Data: [USGS Earthquake Hazards Program](https://earthquake.usgs.gov/earthquakes/feed/v1.0/geojson.php) (the 30 days up to 2026-12-30, M4.5 and above). Public domain.
