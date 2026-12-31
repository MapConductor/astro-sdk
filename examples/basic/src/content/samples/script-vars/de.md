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
MapLibreMapView {
    id = "bus-map"
    cameraPosition = MapCameraPosition(position = (35.6735, 139.7713), zoom = 14)
    mapDesign = MapLibreDesign.OsmBrightJa

    var busAt = (35.6812, 139.7671)
    var running = true

    Polyline {
        points = [(35.6812, 139.7671), (35.6717, 139.7650), (35.6654, 139.7707), (35.6702, 139.7796), (35.6812, 139.7671)]
        strokeColor = "#f59e0b"
        strokeWidth = 4.dp
    }

    Marker {
        id = "bus"
        position = busAt
        icon = DefaultMarkerIcon(fillColor = "#f59e0b", label = "🚌")
        onClick {
            if (running) { running = false } else { running = true }
        }
    }
}
```

Der Kern des Skripts (`script.ts`) sind diese drei Zeilen:

```ts
const { vars } = await whenMapScript('bus-map');
setInterval(() => {
  if (vars.running) vars.busAt = positionAt(performance.now());
}, 200);
```

`positionAt` berechnet aus der Uhrzeit die Position zwischen den Haltestellen (das Rechnen ist Aufgabe des Skripts; die DSL enthält keine Berechnungen).
