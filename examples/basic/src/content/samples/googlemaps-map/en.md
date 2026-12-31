---
title: Google Maps
description: Switches the map provider to Google Maps. Only the map view's name and design change; what goes inside is written the same way.
category: provider
order: 2
---

Install `@mapconductor/astro-for-googlemaps` to use `GoogleMapView`. Markers, bubbles and everything else inside the map are written the same way as for MapLibre.

```sh
npm install @mapconductor/astro-for-googlemaps
```

Google Maps maps need an API key. Don't write it in the Markdown: put it in the site's `.env` as `PUBLIC_GOOGLE_MAPS_API_KEY`, and the build reads it from there.
The key reaches the browser, so restrict the sites that may use it to your own domain.

```sh
# .env (keep it out of the repository)
PUBLIC_GOOGLE_MAPS_API_KEY=…
```

```mapconductor show-code
GoogleMapView {
    cameraPosition = MapCameraPosition(position = (35.6812, 139.7671), zoom = 14)
    mapDesign = GoogleMapDesign.Normal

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

`GoogleMapView2D` is available too.
