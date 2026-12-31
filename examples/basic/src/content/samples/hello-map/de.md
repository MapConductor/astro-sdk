---
title: Ihre erste Karte
description: Eine Karte in einen Markdown-Codeblock schreiben. In vier Schritten entstehen Karte, Marker und Infoblase.
category: start
order: 1
---

In MapConductor for Astro wird ein ```` ```mapconductor ````-Codeblock in Markdown zu einer Karte.
Unter der Karte jedes Schritts steht der Codeblock, der diese Karte beschreibt.
Sie müssen kein JavaScript schreiben. Die Namen der Elemente und Eigenschaften sind dieselben wie in den anderen Ausgaben von MapConductor (Android, iOS, React), sodass Sie Gelerntes direkt weiterverwenden können.

## 0. Vorbereitung

Installieren Sie in Ihrem Astro-Projekt den Kern von MapConductor (`@mapconductor/astro-sdk`) und einen Kartenanbieter (für MapLibre
`@mapconductor/astro-for-maplibre`). Die Kartenbibliothek (`maplibre-gl`) wird mit dem Anbieter installiert.

```sh
npm install @mapconductor/astro-sdk @mapconductor/astro-for-maplibre
```

Ergänzen Sie in `astro.config.mjs` eine Zeile für die Integration. Damit werden ```` ```mapconductor ````-Codeblöcke zu Karten.
Installierte Anbieter und Erweiterungspakete werden automatisch gefunden; weitere Angaben sind nicht nötig.

```js
import { defineConfig } from 'astro/config';
import mapconductor from '@mapconductor/astro-sdk/integration';

export default defineConfig({
  integrations: [mapconductor()],
});
```

Erweiterungen wie GeoJSON oder Clustering fügen Sie bei Bedarf hinzu, etwa `@mapconductor/astro-geojson` (das steht jeweils auf der Seite des Beispiels).

## 1. Eine Karte platzieren

Schreiben Sie den Namen der Kartenansicht (`MapLibreMapView`) und legen Sie die anfängliche Kameraposition und das Design fest. Koordinaten werden als `(Breitengrad, Längengrad)` angegeben.

```mapconductor show-code
MapLibreMapView {
    cameraPosition = MapCameraPosition(position = (35.6812, 139.7671), zoom = 14)
    mapDesign = MapLibreDesign.OsmBrightJa
}
```

## 2. Einen Marker platzieren

Schreiben Sie `Marker` in den Block der Karte. Mit `icon` ändern Sie Farbe und Beschriftung der Stecknadel.

```mapconductor show-code
MapLibreMapView {
    cameraPosition = MapCameraPosition(position = (35.6812, 139.7671), zoom = 14)
    mapDesign = MapLibreDesign.OsmBrightJa

    Marker {
        id = "tokyo-station"
        position = (35.6812, 139.7671)
        icon = DefaultMarkerIcon(fillColor = "#e60012", label = "B")
    }
}
```

## 3. Beim Klicken eine Infoblase öffnen

Eine `var` ist ein Wert, den sich die Karte merkt (hier: welcher Marker ausgewählt ist).
Ändert das `onClick` des Markers die `var`, wird die Karte neu aufgebaut und die Infoblase erscheint. Ein Klick an eine andere Stelle der Karte schließt sie.
Den Inhalt der Infoblase schreiben Sie in Markdown.

```mapconductor show-code
MapLibreMapView {
    cameraPosition = MapCameraPosition(position = (35.6812, 139.7671), zoom = 14)
    mapDesign = MapLibreDesign.OsmBrightJa

    var selected = null

    Marker {
        id = "tokyo-station"
        position = (35.6812, 139.7671)
        icon = DefaultMarkerIcon(fillColor = "#e60012", label = "B")
        onClick { marker -> selected = marker }
    }

    onMapClick { selected = null }

    if (selected != null) {
        InfoBubble {
            marker = selected
            content {
                **Bahnhof Tokio**

                Das Empfangsgebäude aus rotem Backstein wurde 1914 eröffnet.
            }
        }
    }
}
```

## 4. Formen darüberlegen

Kreise (`Circle`) und Linien (`Polyline`) schreiben Sie auf dieselbe Weise. Längen erhalten eine Einheit, etwa `2.dp`.

```mapconductor show-code
MapLibreMapView {
    cameraPosition = MapCameraPosition(position = (35.6812, 139.7671), zoom = 14)
    mapDesign = MapLibreDesign.OsmBrightJa

    Circle {
        center = (35.6812, 139.7671)
        radiusMeters = 500
        fillColor = "#e6001222"
        strokeColor = "#e60012"
        strokeWidth = 2.dp
    }

    Polyline {
        points = [(35.6812, 139.7671), (35.6717, 139.7650), (35.6654, 139.7707)]
        strokeColor = Color.Blue
        strokeWidth = 4.dp
    }

    Marker {
        position = (35.6812, 139.7671)
        icon = DefaultMarkerIcon(fillColor = "#e60012", label = "B")
    }
}
```

Die vollständige Schreibweise finden Sie in den Beispielen links und in [MAP_DSL.md](https://github.com/MapConductor/astro-sdk/blob/main/MAP_DSL.md).
