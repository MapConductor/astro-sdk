---
title: MapTiler
description: Switches the map provider to MapTiler. Only the map view's name and design change; what goes inside is written the same way.
category: provider
order: 6
---

Install `@mapconductor/astro-for-maptiler` to use `MapTilerMapView`. Markers, bubbles and everything else inside the map are written the same way as for MapLibre.

```sh
npm install @mapconductor/astro-for-maptiler
```

MapTiler maps need an API key. Don't write it in the Markdown: put it in the site's `.env` as `PUBLIC_MAPTILER_API_KEY`, and the build reads it from there.
The key reaches the browser, so restrict the sites that may use it to your own domain.

```sh
# .env (keep it out of the repository)
PUBLIC_MAPTILER_API_KEY=…
```

```mapconductor show-code
MapTilerMapView {
    cameraPosition = MapCameraPosition(position = (35.6812, 139.7671), zoom = 14)
    mapDesign = MapTilerDesign.Streets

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

`MapTilerMapView2D` is available too.
