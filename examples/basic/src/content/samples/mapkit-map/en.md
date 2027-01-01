---
title: MapKit JS
description: Switches the map provider to MapKit JS. Only the map view's name and design change; what goes inside is written the same way.
category: provider
order: 9
---

Install `@mapconductor/astro-for-mapkit` to use `MapKitMapView`. Markers, bubbles and everything else inside the map are written the same way as for MapLibre.

```sh
npm install @mapconductor/astro-for-mapkit
```

MapKit JS maps need an API key. Don't write it in the Markdown: put it in the site's `.env` as `PUBLIC_MAPKIT_TOKEN`, and the build reads it from there.
The key reaches the browser, so restrict the sites that may use it to your own domain.

```sh
# .env (keep it out of the repository)
PUBLIC_MAPKIT_TOKEN=…
```

```mapconductor show-code
// MapKit JS map view. What you write inside { } goes on this map
// Only this name and mapDesign differ from other providers
MapKitMapView {
    // Initial camera: the center as (lat, lng) and zoom (higher = closer)
    cameraPosition = MapCameraPosition(position = (35.6812, 139.7671), zoom = 14)
    // Map design, chosen from MapKitMapDesign (Standard is the standard map)
    mapDesign = MapKitMapDesign.Standard

    // A var is a value the map remembers. Here, the selected marker
    // null means "nothing selected". When the value changes, the map redraws
    var selected = null

    // Place one marker (a pin on the map)
    Marker {
        id = "tokyo-station"  // The marker's name. Used to refer to it from elsewhere
        position = (35.6812, 139.7671)  // Where to place it (lat, lng)
        // Standard pin. fillColor is the "#RRGGBB" fill, label is the text in the pin
        icon = DefaultMarkerIcon(fillColor = "#e60012", label = "S")
        // When the marker is clicked, the clicked marker arrives as marker;
        // put it into selected to make it "selected"
        onClick { marker -> selected = marker }
    }

    // When the map is clicked anywhere but a marker, clear the selection
    onMapClick { selected = null }

    // Only while selected is not null does the bubble inside appear on the map
    if (selected != null) {
        // Info bubble
        InfoBubble {
            marker = selected  // Which marker to attach it to
            // Bubble content. Inside { } is Markdown (**…** is bold)
            content { **Tokyo Station** }
        }
    }
}
```

A MapKit JS token is issued for your site's domain.
