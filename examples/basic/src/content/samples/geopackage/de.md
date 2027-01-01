---
title: GeoPackage
description: Zeigt aus einer einzigen .gpkg-Datei Luftbildkacheln und darüber Geoobjekte wie Gebäude, Straßen und Bahnstrecken. Ein Klick auf ein Geoobjekt zeigt seine Attribute.
category: extension
order: 7
---

GeoPackage (`.gpkg`) ist ein Format, das Kartenkacheln und Geoobjekte (Gebäude, Straßen usw.) in einer einzigen Datei bündelt.
Sie brauchen keinen Server: Es genügt, die Datei abzulegen, um sie auf der Karte anzuzeigen. Der Browser liest nicht die ganze Datei, sondern nur die Teile, die für den sichtbaren Bereich nötig sind.

```sh
npm install @mapconductor/astro-geopackage @mapconductor/astro-vectortile
```

Die Datei `tokyo-station.gpkg` dieser Seite (etwa 4 MB) enthält zwei Arten von Daten aus der Umgebung des Bahnhofs Tokio.

- `tokyo_station`: Luftbildkacheln. Sie werden mit `GeoPackageRasterLayer` angezeigt.
- `building` `road` `railway` `waterarea` `label`: Geoobjekte. Sie werden mit `VectorTileLayer` und einem Stil angezeigt, der Farben und Linienstärken festlegt (`features.style.json`).

```mapconductor show-code
// Kartenansicht von MapLibre
MapLibreMapView {
    // Anfangskamera: Mittelpunkt (Breite, Länge) und zoom (größer = näher)
    // Rund um den Bahnhof Tokio
    cameraPosition = MapCameraPosition(position = (35.6812, 139.7671), zoom = 16)

    // Das angeklickte Geoobjekt. Anfangs null
    var picked = null
    // Die Klickstelle. Dort wird die Infoblase gezeigt
    var clickedAt = null

    // Bildkacheln (Luftbilder) aus dem GeoPackage darüberlegen
    GeoPackageRasterLayer {
        url = "./tokyo-station.gpkg"  // GeoPackage-Datei. Relative Pfade gelten ab diesem Dokument
        table = "tokyo_station"  // Name der Tabelle mit den Bildkacheln in der Datei
        // Quellenangabe (Attribution). Erscheint unten rechts auf der Karte. Eine Zeile Markdown
        attribution = "Quelle: [Geospatial Information Authority of Japan](https://maps.gsi.go.jp/development/ichiran.html)"
    }

    // Geoobjekte wie Gebäude, Straßen und Gleise nach einer Stil-Datei zeichnen
    // (Datenquelle geopackage://… und Farben stehen in features.style.json)
    VectorTileLayer {
        style = "./features.style.json"  // MapLibre-Stil. Die Datei neben diesem Dokument
        zIndex = 1  // Stapelreihenfolge. Größer liegt oben. Über den Luftbildern zeichnen
        // Beim Klick auf ein Geoobjekt. feature ist das Geoobjekt, position die Klickstelle
        onClick { feature, position ->
            picked = feature
            clickedAt = position
        }
    }

    // Bei einem Klick auf die Karte zuerst die Infoblase ausblenden
    onMapClick { clickedAt = null }

    // Wurde ein Geoobjekt angeklickt, die Infoblase zeigen
    if (clickedAt != null) {
        // Infoblase. Sie hängt an der Klickstelle
        InfoBubble {
            position = clickedAt  // An der Klickstelle zeigen
            // Inhalt ist Markdown. An {{ … }} wird der Wert einer var eingesetzt
            // sourceLayer ist der Tabellenname, properties sind die Attribute des Geoobjekts
            content {
                **{{ picked.sourceLayer }}** (id {{ picked.id }})

                Typcode {{ picked.properties.ftCode }} · {{ picked.properties.knj }}
            }
        }
    }
}
```

Wenn Sie auf ein Gebäude, eine Straße oder eine Bahnstrecke klicken, zeigt die Infoblase den Namen der Tabelle des Geoobjekts (`feature.sourceLayer`) und seine Attribute (`feature.properties`).
Bei Ortsnamen (`label`) steht der Name in `knj`. Ein Klick auf eine leere Stelle schließt die Infoblase.

Das angeklickte Geoobjekt wird über den Index (R-Baum) im GeoPackage gesucht, wobei nur die Umgebung der angeklickten Stelle gelesen wird.
Die Datei wird nicht erneut vollständig gelesen. Anklickbar sind Geoobjekte aus den GeoPackage-Tabellen, die der Stil zeichnet; ausgewählt wird das zuoberst gezeichnete.

## Stil der Geoobjekte

`features.style.json` ist ein MapLibre-Stil. Den Speicherort der Daten schreiben Sie nach `geopackage://`. Für eine Datei neben diesem Dokument können Sie mit `./` beginnen.

```json
"sources": {
  "gpkg": { "type": "vector", "url": "geopackage://./tokyo-station.gpkg" }
},
"layers": [
  { "id": "building-0", "type": "fill", "source": "gpkg", "source-layer": "building",
    "paint": { "fill-color": "#f59e0b", "fill-opacity": 0.45 } }
]
```

Unter `source-layer` geben Sie den Namen der GeoPackage-Tabelle an (z. B. `building`).

Auch für große Datenmengen eignet sich GeoPackage. Selbst bei Dateien von mehreren Hundert MB wird nur gelesen, was für den sichtbaren Bereich nötig ist, sodass die Karte sofort nach dem Öffnen der Seite erscheint (es geht schneller, wenn die Geoobjekte in der Datei nach räumlicher Nähe sortiert sind).

Daten: erstellt auf Grundlage von Daten der Geospatial Information Authority of Japan (nahtlose Luftbilder, experimentelle Bereitstellung von Vektorkacheln).
