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
// Die MapConductor-Integration (macht mapconductor-Codeblöcke zu Karten)
import mapconductor from '@mapconductor/astro-sdk/integration';

export default defineConfig({
  // Nur diese eine Zeile ergänzen. Installierte Anbieter und Erweiterungen werden
  // automatisch gefunden
  integrations: [mapconductor()],
});
```

Erweiterungen wie GeoJSON oder Clustering fügen Sie bei Bedarf hinzu, etwa `@mapconductor/astro-geojson` (das steht jeweils auf der Seite des Beispiels).

## 1. Eine Karte platzieren

Schreiben Sie den Namen der Kartenansicht (`MapLibreMapView`) und legen Sie die anfängliche Kameraposition und das Design fest. Koordinaten werden als `(Breitengrad, Längengrad)` angegeben.

```mapconductor show-code
// Kartenansicht. Der Name bestimmt den Anbieter (die Bibliothek, die die Karte zeichnet)
// Hier MapLibre. In { } stehen die Einstellungen und der Inhalt dieser Karte
MapLibreMapView {
    // Anfangs gezeigter Ort und Vergrößerung (Anfangsposition der Kamera)
    // position ist der Kartenmittelpunkt (Breite, Länge). Nord/Ost positiv, Süd/West negativ
    // zoom 0 zeigt die ganze Welt, jede Stufe mehr vergrößert auf das Doppelte
    // Hier mit dem Bahnhof Tokio in der Mitte und 14, damit man die Stadt erkennt
    cameraPosition = MapCameraPosition(position = (35.6812, 139.7671), zoom = 14)
    // Kartendesign (Aussehen). OsmBrightJa ist eine helle Karte mit japanischen Ortsnamen
    mapDesign = MapLibreDesign.OsmBrightJa
}
```

## 2. Einen Marker platzieren

Schreiben Sie `Marker` in den Block der Karte. Mit `icon` ändern Sie Farbe und Beschriftung der Stecknadel.

```mapconductor show-code
// Kartenansicht von MapLibre
MapLibreMapView {
    // Anfangskamera: Mittelpunkt (Breite, Länge) und zoom (größer = näher)
    cameraPosition = MapCameraPosition(position = (35.6812, 139.7671), zoom = 14)
    // Kartendesign (helle Karte mit japanischen Ortsnamen)
    mapDesign = MapLibreDesign.OsmBrightJa

    // Einen Marker (Nadel) in die Kartenansicht setzen
    Marker {
        id = "tokyo-station"  // Name des Markers (um ihn von anderer Stelle aus anzusprechen)
        position = (35.6812, 139.7671)  // Position (Breite, Länge)
        // Aussehen der Nadel. DefaultMarkerIcon ist die Standardnadel
        // fillColor ist die Füllfarbe (hexadezimal "#RRGGBB"), label der Text in der Nadel
        icon = DefaultMarkerIcon(fillColor = "#e60012", label = "B")
    }
}
```

## 3. Beim Klicken eine Infoblase öffnen

Eine `var` ist ein Wert, den sich die Karte merkt (hier: welcher Marker ausgewählt ist).
Ändert das `onClick` des Markers die `var`, wird die Karte neu aufgebaut und die Infoblase erscheint. Ein Klick an eine andere Stelle der Karte schließt sie.
Den Inhalt der Infoblase schreiben Sie in Markdown.

```mapconductor show-code
// Kartenansicht von MapLibre
MapLibreMapView {
    // Anfangskamera: Mittelpunkt (Breite, Länge) und zoom (größer = näher)
    cameraPosition = MapCameraPosition(position = (35.6812, 139.7671), zoom = 14)
    // Kartendesign (helle Karte mit japanischen Ortsnamen)
    mapDesign = MapLibreDesign.OsmBrightJa

    // var ist ein Wert (Variable), den sich die Karte merkt. Hier der ausgewählte Marker
    // Anfangs null (nichts ausgewählt). Ändert sich der Wert, wird die Karte neu gezeichnet
    var selected = null

    // Marker am Bahnhof Tokio
    Marker {
        id = "tokyo-station"  // Name des Markers
        position = (35.6812, 139.7671)  // Position (Breite, Länge)
        // Rote Standardnadel mit dem Buchstaben „B“
        icon = DefaultMarkerIcon(fillColor = "#e60012", label = "B")
        // Was beim Klick auf den Marker passiert
        // Der angeklickte Marker kommt als marker an und wird in selected gespeichert
        onClick { marker -> selected = marker }
    }

    // Was beim Klick auf die Karte außerhalb eines Markers passiert
    // selected wieder auf null → das if unten gilt nicht mehr, die Infoblase verschwindet
    onMapClick { selected = null }

    // Elemente in einem if erscheinen nur, solange die Bedingung gilt
    // != heißt „ungleich“. Ist selected nicht null, die Infoblase zeigen
    if (selected != null) {
        // Infoblase (ein Rahmen mit Text an einem Marker oder einer Stelle)
        InfoBubble {
            marker = selected  // An welchen Marker sie gehört
            // Inhalt der Infoblase. In { } wird Markdown geschrieben (**…** ist fett)
            // Dieser Teil wird so angezeigt, wie er ist, daher sind dort keine Kommentare möglich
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
// Kartenansicht von MapLibre
MapLibreMapView {
    // Anfangskamera: Mittelpunkt (Breite, Länge) und zoom (größer = näher)
    cameraPosition = MapCameraPosition(position = (35.6812, 139.7671), zoom = 14)
    // Kartendesign (helle Karte mit japanischen Ortsnamen)
    mapDesign = MapLibreDesign.OsmBrightJa

    // Kreis. Bestimmt durch Mittelpunkt und Radius
    Circle {
        center = (35.6812, 139.7671)  // Mittelpunkt (Breite, Länge)
        radiusMeters = 500  // Radius (m). Die tatsächliche Länge am Boden
        // Füllfarbe. Die letzten 2 Stellen von "#RRGGBBAA" sind die Deckkraft
        // (00 durchsichtig, ff deckend; 22 ist sehr blass)
        fillColor = "#e6001222"
        strokeColor = "#e60012"  // Farbe der Randlinie
        strokeWidth = 2.dp  // Breite der Randlinie. dp ist eine Längeneinheit auf dem Bildschirm
    }

    // Linienzug. Verbindet die Punkte in points der Reihe nach
    Polyline {
        // [ ] ist eine Liste von Punkten, jeder als (Breite, Länge). 3 Punkte südlich vom
        // Bahnhof Tokio
        points = [(35.6812, 139.7671), (35.6717, 139.7650), (35.6654, 139.7707)]
        strokeColor = Color.Blue  // Linienfarbe. Benannte Farben wie Color.Blue gehen auch
        strokeWidth = 4.dp  // Linienbreite (dp)
    }

    // Marker passen auf dieselbe Karte. Ohne id wird sie automatisch vergeben
    Marker {
        position = (35.6812, 139.7671)  // Position (Breite, Länge)
        icon = DefaultMarkerIcon(fillColor = "#e60012", label = "B")  // Rote Standardnadel
    }
}
```

Die vollständige Schreibweise finden Sie in den Beispielen links und in [MAP_DSL.md](https://github.com/MapConductor/astro-sdk/blob/main/MAP_DSL.md).
