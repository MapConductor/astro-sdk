---
title: KML
description: Eine Spazierkarte von Higashiyama in Kyoto. Sie wird direkt aus den Ordnern, Stilen und Attributdaten der KML-Datei gezeichnet.
category: extension
order: 3
---

Mit `@mapconductor/astro-kml` steht `KMLLayer` zur Verfügung. Die Schreibweise ist dieselbe wie bei `GeoJSONLayer`.

```sh
npm install @mapconductor/astro-kml
```

Die KML-Datei dieser Karte (`higashiyama.kml`) enthält Tempel und Schreine, Spazierwege, Parks und Sehenswürdigkeiten in Higashiyama, Kyoto (Lage und Form sind ungefähr).
Farben und Linienstärken stammen unverändert aus den Stilen in der KML-Datei.

- Mit `<Folder>` ist sie in „Tempel und Schreine“, „Spazierwege“, „Parks“ und „Sehenswürdigkeiten“ gegliedert.
- Mit `<Style>` und `<StyleMap>` werden Tempelgelände, Spazierwege und Sehenswürdigkeiten je nach Art unterschiedlich eingefärbt.
- Das Gelände des Kiyomizu-dera besteht aus zwei getrennten Flächen, die ein einziges Geoobjekt (`<MultiGeometry>`) bilden. Ein Klick auf eine der beiden ergibt jeweils den Kiyomizu-dera.
- Im Maruyama-Park ist der Teich als Loch (`<innerBoundaryIs>`) ausgespart. Ein Klick auf den Teich trifft den Park nicht.
- Jedes Geoobjekt hat über `<ExtendedData>` eine Art (`kind`) und eine Beschreibung (`note`).
- KML kennt keine Möglichkeit, Namen und Beschreibungen je Sprache zu speichern. Deshalb steht das Englische in eigenen Feldern von `<ExtendedData>` (`name_en` / `kind_en` / `note_en`).
  Die Formen bleiben in einer einzigen Datei, und die Seiten außer der japanischen lesen Werte wie `{{ place.name_en }}` (auch diese deutsche Seite).

Ein Klick auf ein Geoobjekt zeigt dessen Namen und Attribute in einer Infoblase.
Die `feature.properties` des angeklickten Geoobjekts (`<name>` und `<ExtendedData>` aus der KML) werden in einer `var` gespeichert und in der Infoblase mit Ausdrücken wie `{{ place.name_en }}` gelesen.
Sie müssen nicht für jedes Geoobjekt eine eigene Infoblase schreiben.

```mapconductor show-code
MapLibreMapView {
    cameraPosition = MapCameraPosition(position = (34.9990, 135.7820), zoom = 15)
    mapDesign = MapLibreDesign.OsmBrightJa

    var clickedAt = null
    var place = null

    ResetButton {}

    KMLLayer {
        source = "./higashiyama.kml"
        onClick { feature, position ->
            clickedAt = position
            place = feature.properties
        }
    }

    onMapClick { clickedAt = null }

    if (clickedAt != null) {
        InfoBubble {
            position = clickedAt
            content {
                **{{ place.name_en }}** ({{ place.kind_en }})

                {{ place.note_en }}
            }
        }
    }
}
```
