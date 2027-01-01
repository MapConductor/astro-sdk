---
title: Vektorkacheln
description: Zeichnet Vektorkacheln mit einem MapLibre-Stil (style.json). Die Daten werden direkt aus einer PMTiles-Datei gelesen.
category: extension
order: 8
---

`VectorTileLayer` zeichnet Vektorkacheln nach einem MapLibre-Stil (`style.json`) auf die Karte.
Der Stil ist eine Datei neben diesem Dokument (`florence.style.json`); dort werden Farben und Linienstärken festgelegt.

```sh
npm install @mapconductor/astro-vectortile
```

Die Daten sind die von Protomaps veröffentlichte Karte von Florenz (PMTiles); im Stil steht ihr Speicherort nach `pmtiles://`. Ein Kachelserver ist nicht nötig.

```mapconductor show-code
// Kartenansicht von MapLibre
MapLibreMapView {
    // Anfangskamera: Mittelpunkt (Breite, Länge) und zoom (größer = näher)
    // Hier Florenz
    cameraPosition = MapCameraPosition(position = (43.7696, 11.2558), zoom = 14)

    // Ebene, die Vektorkacheln zeichnet (astro-vectortile)
    VectorTileLayer {
        // MapLibre-Stil (style.json). Die Datei neben diesem Dokument
        // Datenquelle, Farben und Linienbreiten stehen alle in dieser Datei
        style = "./florence.style.json"
    }
}
```

Die `sources` des Stils lauten so:

```json
"sources": {
  "protomaps": {
    "type": "vector",
    "url": "pmtiles://https://pmtiles.io/protomaps(vector)ODbL_firenze.pmtiles"
  }
}
```

Daten: © OpenStreetMap contributors (Protomaps).
