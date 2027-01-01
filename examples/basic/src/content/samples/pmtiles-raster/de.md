---
title: Rasterkacheln aus PMTiles
description: Liest Kacheln, die in einer einzigen Datei gebündelt sind (PMTiles), direkt vom Server und zeigt sie an.
category: extension
order: 4
---

Mit `@mapconductor/astro-pmtiles` steht `PMTilesRasterLayer` zur Verfügung.
Unter `url` geben Sie die PMTiles-Datei an (eine `http(s)://`-URL oder einen relativen Pfad von diesem Dokument aus).
Sie brauchen keinen Kachelserver: Es genügt, die Datei abzulegen, um sie über die Karte zu legen.

```sh
npm install @mapconductor/astro-pmtiles
```

```mapconductor show-code
// Kartenansicht von MapLibre
MapLibreMapView {
    // Anfangskamera: Mittelpunkt (Breite, Länge) und zoom (größer = näher)
    // Hier der Mount Whitney
    cameraPosition = MapCameraPosition(position = (36.5785, -118.2923), zoom = 13)

    // Bildkacheln aus PMTiles (Kacheln in einer einzigen Datei) darüberlegen
    // (astro-pmtiles). Gelesen werden nur die benötigten Teile der Datei
    PMTilesRasterLayer {
        // Die PMTiles-Datei. Eine https://-URL oder ein relativer Pfad ab diesem Dokument
        url = "https://pmtiles.io/usgs-mt-whitney-8-15-webp-512.pmtiles"
        // Quellenangabe (Attribution). Erscheint unten rechts auf der Karte. Eine Zeile Markdown
        attribution = "[USGS](https://www.usgs.gov/)"
    }
}
```

Eine topografische Karte des USGS vom Mount Whitney (Kalifornien).
