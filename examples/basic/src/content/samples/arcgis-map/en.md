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
ArcGISMapView {
    cameraPosition = MapCameraPosition(position = (35.6586, 139.7454), zoom = 15, tilt = 60)
    mapDesign = ArcGISDesign.Streets

    Marker { position = (35.6586, 139.7454); icon = DefaultMarkerIcon(label = "T") }
}
```

## A 2D map (ArcGISMapView2D)

`ArcGISMapView2D` is a flat map. Clicking the marker opens a bubble.

```mapconductor show-code
ArcGISMapView2D {
    cameraPosition = MapCameraPosition(position = (35.6812, 139.7671), zoom = 14)
    mapDesign = ArcGISDesign.LightGray

    var selected = null

    Marker {
        id = "station"
        position = (35.6812, 139.7671)
        icon = DefaultMarkerIcon(fillColor = Color.Red, label = "S", labelTextColor = Color.White)
        onClick { marker -> selected = marker }
    }

    onMapClick { selected = null }

    if (selected != null) {
        InfoBubble {
            marker = selected
            content { **Tokyo Station** — on ArcGIS's 2D map, bubbles are written the same way. }
        }
    }
}
```
