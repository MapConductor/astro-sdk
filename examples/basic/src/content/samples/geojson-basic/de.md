---
title: GeoJSON-Grundlagen
description: Lädt eine GeoJSON-Datei, die neben dem Dokument liegt, und zeichnet ein Polygon mit Löchern.
category: extension
order: 1
---

Mit `@mapconductor/astro-geojson` steht `GeoJSONLayer` zur Verfügung. In der astro.config müssen Sie nichts ergänzen.
Unter `source` geben Sie die GeoJSON-Datei an. Relative Pfade werden vom Speicherort dieses Dokuments aus aufgelöst.
Hier wird ein Polygon in Dubai mit zwei Löchern (`./dubai.geojson`) gezeichnet.

```sh
npm install @mapconductor/astro-geojson
```

```mapconductor show-code
MapLibreMapView {
    cameraPosition = MapCameraPosition(position = (25.255377, 55.3089185), zoom = 13)

    GeoJSONLayer {
        source = "./dubai.geojson"
        fillColor = "#3bb2d07f"
        strokeColor = "#1d7082"
        strokeWidth = 2
    }
}
```

Bei Farben im Format `"#rrggbbaa"` geben die letzten zwei Stellen die Deckkraft an (`7f` ist etwa halbtransparent).
