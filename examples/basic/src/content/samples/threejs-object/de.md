---
title: Ein three.js-Objekt darüberlegen
description: Die Karte wird in der DSL geschrieben, das 3D-Objekt aus three.js setzt das Skript der Seite auf die Koordinaten des Bahnhofs Tokio.
category: script
order: 1
---

Was sich nicht in der DSL schreiben lässt, kombinieren Sie mit dem Skript der Seite. Wenn Sie der Karte eine `id` geben, erhalten Sie sie im Skript
mit `getMapView("threejs-map")`.

Hier wird die Karte in der DSL geschrieben, und das Skript legt ein rotierendes 3D-Objekt ([three.js](https://threejs.org/)) auf die Koordinaten des Bahnhofs Tokio.
Auch wenn Sie die Karte verschieben oder zoomen, bleibt das Objekt am Bahnhof Tokio.

```mapconductor show-code
// Kartenansicht von MapLibre. Das 3D-Objekt legt das Skript dieser Seite darüber
MapLibreMapView {
    id = "threejs-map"  // Der Name, mit dem das Skript die Karte über getMapView anspricht
    // Anfangskamera: Mittelpunkt (Breite, Länge), zoom (größer = näher),
    // tilt ist die Neigung gegenüber der Senkrechten (45 = schräg von oben)
    cameraPosition = MapCameraPosition(position = (35.6812, 139.7671), zoom = 16, tilt = 45)
    // Helle Karte mit japanischen Ortsnamen
    mapDesign = MapLibreDesign.OsmBrightJa
}
```

Das Skript (`script.ts`):

```ts
// Funktion, die eine Koordinate (GeoPoint) erzeugt
import { createGeoPoint } from '@mapconductor/js-sdk-core';
// Funktion, die eine Kartenansicht des Dokuments per id holt
import { getMapView } from '@mapconductor/astro-sdk/client';
// Legt ein three.js-Objekt über die Karte (Datei im selben Ordner)
import { mountThreeMapObject } from './threeMapObject';

// Wo das Objekt steht. Im Skript werden Breite und Länge mit Namen geschrieben
const TOKYO_STATION = createGeoPoint({ latitude: 35.6812, longitude: 139.7671 });

async function start() {
  // Die Kartenansicht, die im DSL als id = "threejs-map" steht
  const map = getMapView('threejs-map');
  // Warten, bis das Element der Kartenansicht verwendbar ist
  await customElements.whenDefined(map.localName);
  // Warten, bis die Karte fertig geladen ist
  await map.loaded;
  // Zustand der Karte (map.state) und Ort übergeben, um das Objekt zu platzieren
  mountThreeMapObject(map.state, TOKYO_STATION);
}
void start();
```

`threeMapObject.ts` legt die three.js-Ansicht über die Karte, berechnet aus den Kartenkoordinaten die Bildschirmposition und platziert dort das Objekt.
