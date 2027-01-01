---
title: PMTiles image tiles
description: Reads tiles packed into a single file (PMTiles) directly from a server and shows them.
category: extension
order: 4
---

Install `@mapconductor/astro-pmtiles` to use `PMTilesRasterLayer`.
In `url`, write the PMTiles file (an `http(s)://` URL, or a path relative to this document).
You don't need a tile server: put the file in place, and it can be laid over the map.

```sh
npm install @mapconductor/astro-pmtiles
```

```mapconductor show-code
// MapLibre map view
MapLibreMapView {
    // Initial camera: the center as (lat, lng) and zoom (higher = closer)
    // Here, Mount Whitney
    cameraPosition = MapCameraPosition(position = (36.5785, -118.2923), zoom = 13)

    // Overlay the image tiles of a PMTiles file (tiles packed into one file)
    // (astro-pmtiles). Only the needed parts of the file are read
    PMTilesRasterLayer {
        // The PMTiles file: an https:// URL or a path relative to this document
        url = "https://pmtiles.io/usgs-mt-whitney-8-15-webp-512.pmtiles"
        // Attribution (source), shown at the map's bottom right. One line of Markdown
        attribution = "[USGS](https://www.usgs.gov/)"
    }
}
```

A USGS topographic map of Mount Whitney (California).
