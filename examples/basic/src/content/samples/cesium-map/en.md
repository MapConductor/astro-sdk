---
title: Cesium
description: Switches the map provider to Cesium. Only the map view's name and design change; what goes inside is written the same way.
category: provider
order: 13
---

Install `@mapconductor/astro-for-cesium` to use `CesiumMapView`. Markers, bubbles and everything else inside the map are written the same way as for MapLibre.

```sh
npm install @mapconductor/astro-for-cesium
```

No API key is needed.

```mapconductor show-code
CesiumMapView {
    cameraPosition = MapCameraPosition(position = (35.6812, 139.7671), zoom = 14)
    mapDesign = CesiumDesign.Default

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
            content { **Tokyo Station** }
        }
    }
}
```

Cesium's Workers and other files are loaded from Cesium's CDN, at the same version as the installed `cesium`.
