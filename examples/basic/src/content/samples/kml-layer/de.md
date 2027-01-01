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
// Kartenansicht von MapLibre
MapLibreMapView {
    // Anfangskamera: Mittelpunkt (Breite, Länge) und zoom (größer = näher)
    // Hier Higashiyama in Kyoto
    cameraPosition = MapCameraPosition(position = (34.9990, 135.7820), zoom = 15)
    // Helle Karte mit japanischen Ortsnamen
    mapDesign = MapLibreDesign.OsmBrightJa

    // Die Klickstelle. Anfangs null (noch nicht geklickt)
    var clickedAt = null
    // Attribute des angeklickten Geoobjekts (<name> und <ExtendedData> der KML)
    var place = null

    // Schaltfläche, die die Karte auf den geschriebenen Zustand zurücksetzt
    ResetButton {}

    // Ebene, die eine KML-Datei lädt und zeichnet (astro-kml)
    // Farben und Linienbreiten kommen unverändert aus den Stilen in der KML
    KMLLayer {
        source = "./higashiyama.kml"  // KML-Datei. Relative Pfade gelten ab diesem Dokument
        // Beim Klick auf ein Geoobjekt. feature ist das Geoobjekt, position die Klickstelle
        onClick { feature, position ->
            clickedAt = position
            place = feature.properties  // Nur die Attribute merken
        }
    }

    // Nur aufgerufen, wenn kein Geoobjekt getroffen wurde. Blendet die Infoblase aus
    onMapClick { clickedAt = null }

    // Nach einem Klick die Infoblase zeigen
    if (clickedAt != null) {
        // Infoblase. Sie hängt an der Klickstelle
        InfoBubble {
            position = clickedAt  // An der Klickstelle zeigen
            // Inhalt ist Markdown. An {{ place.name_en }} steht der englische Name des Geoobjekts
            // kind_en ist die Art, note_en die Erläuterung (Einträge aus <ExtendedData> der KML)
            content {
                **{{ place.name_en }}** ({{ place.kind_en }})

                {{ place.note_en }}
            }
        }
    }
}
```
