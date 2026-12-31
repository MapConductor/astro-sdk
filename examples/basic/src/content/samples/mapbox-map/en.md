---
title: Mapbox
description: Switches the map provider to Mapbox. Only the map view's name and design change; what goes inside is written the same way.
category: provider
order: 3
---

Install `@mapconductor/astro-for-mapbox` to use `MapboxMapView`. Markers, bubbles and everything else inside the map are written the same way as for MapLibre.

```sh
npm install @mapconductor/astro-for-mapbox
```

Mapbox maps need an API key. Don't write it in the Markdown: put it in the site's `.env` as `PUBLIC_MAPBOX_ACCESS_TOKEN`, and the build reads it from there.
The key reaches the browser, so restrict the sites that may use it to your own domain.

```sh
# .env (keep it out of the repository)
PUBLIC_MAPBOX_ACCESS_TOKEN=…
```

```mapconductor show-code
MapboxMapView {
    cameraPosition = MapCameraPosition(position = (35.6812, 139.7671), zoom = 14)
    mapDesign = MapboxMapDesign.Streets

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

`MapboxMapView2D` is available too.
