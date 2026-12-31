---
title: Azure Maps
description: Switches the map provider to Azure Maps. Only the map view's name and design change; what goes inside is written the same way.
category: provider
order: 8
---

Install `@mapconductor/astro-for-azuremaps` to use `AzureMapsMapView`. Markers, bubbles and everything else inside the map are written the same way as for MapLibre.

```sh
npm install @mapconductor/astro-for-azuremaps
```

Azure Maps maps need an API key. Don't write it in the Markdown: put it in the site's `.env` as `PUBLIC_AZURE_MAPS_SUBSCRIPTION_KEY`, and the build reads it from there.
The key reaches the browser, so restrict the sites that may use it to your own domain.

```sh
# .env (keep it out of the repository)
PUBLIC_AZURE_MAPS_SUBSCRIPTION_KEY=…
```

```mapconductor show-code
AzureMapsMapView {
    cameraPosition = MapCameraPosition(position = (35.6812, 139.7671), zoom = 14)
    mapDesign = AzureMapsDesign.Road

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
