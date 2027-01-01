---
title: Rasterebene
description: Legt Kartenkacheln der Geospatial Information Authority of Japan über die Karte und ergänzt eine Quellenangabe.
category: layer
order: 1
---

Unter `source` von `RasterLayer` geben Sie eine Vorlage für die Kachel-URL an (`{z}/{x}/{y}`).
Die Quellen in `attributionRules` erscheinen in der Quellenangabe unten rechts auf der Karte. Der Text ist einzeiliges Markdown; Links sind möglich.

```mapconductor show-code
// Kartenansicht von MapLibre
MapLibreMapView {
    // Anfangskamera: Mittelpunkt (Breite, Länge) und zoom (größer = näher)
    // Hier die Gegend um den Fuji
    cameraPosition = MapCameraPosition(position = (35.3606, 138.7274), zoom = 11)

    // Rasterebene: Bildkacheln über die Karte legen
    RasterLayer {
        // Herkunft der Kacheln. UrlTemplate gibt sie als URL-Vorlage an
        source = RasterLayerSource.UrlTemplate(
            // {z} ist die Zoomstufe, {x}/{y} Spalte und Zeile. Die Karte füllt sie passend aus
            // Hier die Standardkarte der Geospatial Information Authority of Japan
            template = "https://cyberjapandata.gsi.go.jp/xyz/std/{z}/{x}/{y}.png",
            tileSize = 256,  // Seitenlänge der gelieferten Kachelbilder (px)
            maxZoom = 18,  // Kacheln gibt es bis Zoomstufe 18
            // Quellenangabe (Attribution). Erscheint unten rechts auf der Karte. Der Text ist
            // eine Zeile Markdown,
            // [Text](URL) wird zum Link
            attributionRules = [
                AttributionRule(attribution = "Quelle: [Geospatial Information Authority of Japan](https://maps.gsi.go.jp/development/ichiran.html)"),
            ],
        )
        opacity = 0.8  // Deckkraft (0 durchsichtig, 1 deckend). 0.8 lässt die Karte durchscheinen
    }
}
```

Mit `opacity` lassen Sie die darunterliegende Karte durchscheinen. Hier ist der Wert 0,8.
