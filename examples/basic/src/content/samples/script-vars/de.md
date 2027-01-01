---
title: var aus einem Skript setzen
description: Ändert die var einer Karte aus dem Skript der Seite und lässt einen Bus fahren. Ein Klick auf den Bus hält ihn an.
category: script
order: 2
---

Die `var` eines Blocks können Sie aus dem Skript der Seite mit `getMapScript("Karten-id").vars` lesen und schreiben (in einem Skript, das läuft, bevor die Karte gestartet ist, mit `await whenMapScript("Karten-id")`).
Beim Schreiben wird der Block neu ausgewertet und die Karte neu aufgebaut. Das ist nützlich, wenn Sie die Karte nach der Uhrzeit oder nach externen Daten bewegen möchten.

Hier schreibt das Skript alle 0,2 Sekunden `busAt` und lässt den Bus eine Runde fahren. Ein Klick auf den Bus schaltet `running` um und hält ihn an.

```mapconductor show-code
// Kartenansicht von MapLibre
MapLibreMapView {
    // Name der Kartenansicht. Das Skript der Seite spricht diese Karte mit
    // whenMapScript("bus-map") an und liest und schreibt die var unten
    id = "bus-map"
    // Anfangskamera: Mittelpunkt (Breite, Länge) und zoom (größer = näher)
    cameraPosition = MapCameraPosition(position = (35.6735, 139.7713), zoom = 14)
    // Helle Karte mit japanischen Ortsnamen
    mapDesign = MapLibreDesign.OsmBrightJa

    // Position des Busses (Breite, Länge). Das Skript ändert sie alle 0,2 Sekunden
    // Bei jeder Änderung wird die Karte neu gezeichnet, und der Bus fährt
    var busAt = (35.6812, 139.7671)
    // Ob er fährt. Nur solange es true ist, bewegt das Skript busAt weiter
    var running = true

    // Strecke des Busses. Der letzte Punkt gleicht dem ersten, damit er eine Runde fährt
    Polyline {
        points = [(35.6812, 139.7671), (35.6717, 139.7650), (35.6654, 139.7707), (35.6702, 139.7796), (35.6812, 139.7671)]
        strokeColor = "#f59e0b"  // Linienfarbe ("#RRGGBB")
        strokeWidth = 4.dp  // Linienbreite (dp = Länge auf dem Bildschirm)
    }

    // Marker des Busses
    Marker {
        id = "bus"  // Name des Markers
        position = busAt  // Position an die var gebunden → ändert sich busAt, bewegt er sich
        icon = DefaultMarkerIcon(fillColor = "#f59e0b", label = "🚌")  // Bus-Emoji in der Nadel
        // Beim Klick zwischen Fahren und Halten umschalten
        onClick {
            if (running) { running = false } else { running = true }
        }
    }
}
```

Der Kern des Skripts (`script.ts`) sind diese drei Zeilen:

```ts
// Warten, bis die Karte bus-map läuft, und ihren var-Behälter (vars) erhalten
const { vars } = await whenMapScript('bus-map');
// Alle 200 Millisekunden (0,2 Sekunden) wiederholen
setInterval(() => {
  // Nur während der Fahrt die Busposition aus der Zeit berechnen und in busAt schreiben
  // Das Schreiben wertet den DSL-Block neu aus, und der Marker bewegt sich
  if (vars.running) vars.busAt = positionAt(performance.now());
}, 200);
```

`positionAt` berechnet aus der Uhrzeit die Position zwischen den Haltestellen (das Rechnen ist Aufgabe des Skripts; die DSL enthält keine Berechnungen).
