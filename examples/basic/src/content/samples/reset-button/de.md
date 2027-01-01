---
title: Karte zurücksetzen
description: Platziert mit ResetButton eine Schaltfläche, die eine durch Bedienung veränderte Karte wieder in den Zustand versetzt, der im Dokument steht.
category: start
order: 3
---

Eine Karte in einem Dokument verändert sich gegenüber dem geschriebenen Zustand, sobald Leserinnen und Leser sie verschieben oder anklicken.
Platzieren Sie `ResetButton`, erscheint auf der Karte eine Schaltfläche mit einem runden Pfeil. Ein Klick darauf versetzt die Karte wieder in den Zustand, der im Dokument steht.

Zurückgesetzt wird Folgendes:

- die Kamera (Position, Zoom, Ausrichtung und Neigung aus `cameraPosition`)
- das Design der Karte (`mapDesign`)
- alle `var` (sie erhalten ihren deklarierten Wert zurück, sodass auch mit `if` ein- und ausgeblendete Infoblasen wieder wie zu Beginn sind)
- die Eigenschaften der Elemente (auch ein verschobener Marker kehrt an die geschriebene Position zurück)

Verschieben Sie in der Karte unten den Marker, öffnen Sie per Klick die Infoblase oder bewegen Sie die Karte, und klicken Sie dann auf die Schaltfläche oben rechts.

```mapconductor show-code
// Kartenansicht von MapLibre
MapLibreMapView {
    // Anfangskamera: Mittelpunkt (Breite, Länge) und zoom (größer = näher)
    // Beim Zurücksetzen kehrt die Kamera hierher zurück
    cameraPosition = MapCameraPosition(position = (35.6812, 139.7671), zoom = 15)
    // Kartendesign. Beim Zurücksetzen kehrt es zu diesem zurück
    mapDesign = MapLibreDesign.OsmBrightJa

    // Merkt sich den ausgewählten Marker. Anfangs null (keiner)
    // Beim Zurücksetzen bekommen alle var wieder die hier geschriebenen Werte
    var selected = null

    // Runde Pfeil-Schaltfläche, die die Karte auf den Stand des Dokuments zurücksetzt
    // position ist der Platz ("horizontal vertikal"), label Beschreibung und Vorlesename
    // Mit ; getrennt passen mehrere Eigenschaften in eine Zeile
    ResetButton { position = "right top"; label = "Karte zurücksetzen" }

    // Marker am Bahnhof Tokio
    Marker {
        id = "station"  // Name des Markers
        position = (35.6812, 139.7671)  // (Breite, Länge). Zurücksetzen bringt ihn hierher
        draggable = true  // Mit true lässt er sich mit Finger oder Maus verschieben
        icon = DefaultMarkerIcon(label = "B")  // Standardnadel mit dem Buchstaben „B“
        // Den angeklickten Marker in selected speichern
        onClick { marker -> selected = marker }
    }

    // Klick auf eine andere Stelle der Karte hebt die Auswahl auf
    onMapClick { selected = null }

    // Die Infoblase nur zeigen, solange selected nicht null ist
    if (selected != null) {
        // Infoblase
        InfoBubble {
            marker = selected  // An den ausgewählten Marker hängen
            // Inhalt der Infoblase (Markdown; auch nach dem – ist es Text)
            content { **Bahnhof Tokio** – auch nach dem Verschieben bringt die Schaltfläche ihn an seinen Platz zurück. }
        }
    }
}
```

## Position der Schaltfläche

`position` geben Sie mit zwei Wörtern an: `"horizontal vertikal"`. Horizontal ist `left` / `center` / `right`, vertikal `top` / `center` / `bottom` (Standard ist `"right top"`).
Je nach Kartenanbieter sind in den Ecken bereits Schaltflächen etwa für den Zoom vorhanden (bei ArcGIS oben links). Wählen Sie eine Stelle, an der sie sich nicht überdecken.
In der unteren Reihe (`bottom`) wird die Schaltfläche über der Zeile mit der Quellenangabe platziert.

`label` ist die Beschreibung, die beim Darüberfahren mit der Maus erscheint, und der Name, den Screenreader vorlesen (Standard ist das englische `"Reset the map"`).

## Aus dem Skript der Seite

Die Schaltfläche ruft `reset()` der Kartenansicht auf und sendet anschließend das Ereignis `mc-reset` an die Kartenansicht.
Was ein `<script>` zur Karte hinzugefügt hat, kann auf dieses Ereignis reagieren und sich selbst zurücksetzen.

```js
// An das Element der Kartenansicht (id my-map) einen Empfänger für mc-reset hängen
// Wird aufgerufen, nachdem die Schaltfläche die Karte zurückgesetzt hat
document.getElementById('my-map').addEventListener('mc-reset', () => {
  // Zurücksetzen, was das Skript verändert hat
});
```
