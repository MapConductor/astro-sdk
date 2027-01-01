---
title: Vector tiles
description: Draws vector tiles with a MapLibre style (style.json). The data is read directly from a PMTiles file.
category: extension
order: 8
---

`VectorTileLayer` draws vector tiles over the map, following a MapLibre style (`style.json`).
The style is a file placed next to this document (`florence.style.json`), and that is where the colors and line widths are set.

```sh
npm install @mapconductor/astro-vectortile
```

The data is a map of Florence (PMTiles) published by Protomaps, and the style gives its location after `pmtiles://`. No tile server is needed.

```mapconductor show-code
// MapLibre map view
MapLibreMapView {
    // Initial camera: the center as (lat, lng) and zoom (higher = closer)
    // Here, Florence
    cameraPosition = MapCameraPosition(position = (43.7696, 11.2558), zoom = 14)

    // A layer that draws vector tiles (astro-vectortile)
    VectorTileLayer {
        // MapLibre style (style.json), a file next to this document
        // The data location, colors and line widths are all set in this file
        style = "./florence.style.json"
    }
}
```

The style's `sources` are written like this.

```json
"sources": {
  "protomaps": {
    "type": "vector",
    "url": "pmtiles://https://pmtiles.io/protomaps(vector)ODbL_firenze.pmtiles"
  }
}
```

Data: © OpenStreetMap contributors (Protomaps).
