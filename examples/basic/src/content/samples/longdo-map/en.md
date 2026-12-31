---
title: Longdo Map
description: Switches the map provider to Longdo Map. Only the map view's name and design change; what goes inside is written the same way.
category: provider
order: 7
---

Install `@mapconductor/astro-for-longdo` to use `LongdoMapView`. Markers, bubbles and everything else inside the map are written the same way as for MapLibre.

```sh
npm install @mapconductor/astro-for-longdo
```

Longdo Map maps need an API key. Don't write it in the Markdown: put it in the site's `.env` as `PUBLIC_LONGDO_API_KEY`, and the build reads it from there.
The key reaches the browser, so restrict the sites that may use it to your own domain.

```sh
# .env (keep it out of the repository)
PUBLIC_LONGDO_API_KEY=…
```

```mapconductor show-code
LongdoMapView {
    cameraPosition = MapCameraPosition(position = (35.6812, 139.7671), zoom = 14)
    mapDesign = LongdoDesign.Normal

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

`LongdoMapView2D` is available too.
