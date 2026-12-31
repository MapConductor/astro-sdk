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
MapLibreMapView {
    id = "threejs-map"
    cameraPosition = MapCameraPosition(position = (35.6812, 139.7671), zoom = 16, tilt = 45)
    mapDesign = MapLibreDesign.OsmBrightJa
}
```

Das Skript (`script.ts`):

```ts
import { createGeoPoint } from '@mapconductor/js-sdk-core';
import { getMapView } from '@mapconductor/astro-sdk/client';
import { mountThreeMapObject } from './threeMapObject';

const TOKYO_STATION = createGeoPoint({ latitude: 35.6812, longitude: 139.7671 });

async function start() {
  const map = getMapView('threejs-map');
  await customElements.whenDefined(map.localName);
  await map.loaded;
  mountThreeMapObject(map.state, TOKYO_STATION);
}
void start();
```

`threeMapObject.ts` legt die three.js-Ansicht über die Karte, berechnet aus den Kartenkoordinaten die Bildschirmposition und platziert dort das Objekt.
