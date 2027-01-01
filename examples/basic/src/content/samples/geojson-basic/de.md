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
// Kartenansicht von MapLibre
MapLibreMapView {
    // Anfangskamera: Mittelpunkt (Breite, Länge) und zoom (größer = näher)
    // Hier Dubai
    cameraPosition = MapCameraPosition(position = (25.255377, 55.3089185), zoom = 13)

    // Ebene, die eine GeoJSON-Datei lädt und zeichnet (astro-geojson)
    GeoJSONLayer {
        source = "./dubai.geojson"  // GeoJSON-Datei. Relative Pfade gelten ab diesem Dokument
        // Füllung der Flächen. Die letzten 2 Stellen von "#RRGGBBAA" sind die Deckkraft
        // (7f ist etwa halbdurchsichtig)
        fillColor = "#3bb2d07f"
        strokeColor = "#1d7082"  // Farbe der Umrisslinie
        strokeWidth = 2  // Breite der Umrisslinie (px auf dem Bildschirm)
    }
}
```

Bei Farben im Format `"#rrggbbaa"` geben die letzten zwei Stellen die Deckkraft an (`7f` ist etwa halbtransparent).
