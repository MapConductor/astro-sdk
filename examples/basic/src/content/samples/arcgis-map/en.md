---
title: ArcGIS
description: Switches the map provider to ArcGIS. Only the map view's name changes; what goes inside is written the same way.
category: provider
order: 1
---

The map provider is chosen by the map view's name. Change `MapLibreMapView` to `ArcGISMapView`, and the same markers and shapes are drawn on an ArcGIS map.

## Setup

Install the ArcGIS provider. The map library (`@arcgis/core`) comes with it.

```sh
npm install @mapconductor/astro-for-arcgis
```

ArcGIS maps need an API key. Don't write it in the Markdown: put it in the site's `.env` as `PUBLIC_ARCGIS_API_KEY`, and the build reads it from there.

```sh
# .env (keep it out of the repository)
PUBLIC_ARCGIS_API_KEY=…
```

The key reaches the browser (as with every ArcGIS web map). In the ArcGIS Location Platform settings, restrict the sites that may use the key to your own domain.

## A 3D map (ArcGISMapView)

`ArcGISMapView` is a 3D globe. With `tilt` it looks down at an angle. The design is picked from `ArcGISDesign`.

```mapconductor show-code
// ArcGIS 3D map view (a globe). Change only the name to switch providers
ArcGISMapView {
    // Initial camera: the center as (lat, lng), zoom (higher = closer),
    // and tilt, how many degrees from straight down (60 looks down at an angle)
    cameraPosition = MapCameraPosition(position = (35.6586, 139.7454), zoom = 15, tilt = 60)
    // Map design, chosen from ArcGISDesign (Streets is a road map)
    mapDesign = ArcGISDesign.Streets

    // Marker for Tokyo Tower. Separate with ; to write it on one line
    // position is (lat, lng); icon is the standard pin with the letter "T"
    Marker { position = (35.6586, 139.7454); icon = DefaultMarkerIcon(label = "T") }
}
```

## A 2D map (ArcGISMapView2D)

`ArcGISMapView2D` is a flat map. Clicking the marker opens a bubble.

```mapconductor show-code
// ArcGIS flat (2D) map view
ArcGISMapView2D {
    // Initial camera: the center as (lat, lng) and zoom (higher = closer)
    cameraPosition = MapCameraPosition(position = (35.6812, 139.7671), zoom = 14)
    // A light gray design
    mapDesign = ArcGISDesign.LightGray

    // A var is a value the map remembers. Here, the selected marker
    // null means "nothing selected"
    var selected = null

    // Marker for Tokyo Station
    Marker {
        id = "station"  // The marker's name
        position = (35.6812, 139.7671)  // Where to place it (lat, lng)
        // Standard pin. fillColor is the fill color, label is the text in the pin,
        // labelTextColor is the color of that text
        icon = DefaultMarkerIcon(fillColor = Color.Red, label = "S", labelTextColor = Color.White)
        // Put the clicked marker (marker) into selected
        onClick { marker -> selected = marker }
    }

    // When the map is clicked anywhere but a marker, clear the selection
    onMapClick { selected = null }

    // Show the bubble only while selected is not null
    if (selected != null) {
        // Info bubble
        InfoBubble {
            marker = selected  // Which marker to attach it to
            // Bubble content. Inside { } is Markdown (**…** is bold)
            content { **Tokyo Station** — on ArcGIS's 2D map, bubbles are written the same way. }
        }
    }
}
```
