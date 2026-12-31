---
title: Ein three.js-Objekt darüberlegen
description: Die Karte ist in der DSL geschrieben, das three.js-Objekt setzt das Skript der Seite auf die Koordinaten des Bahnhofs Tokio.
category: script
order: 1
---

Was sich in der DSL nicht schreiben lässt, kombinieren Sie mit einem Skript der Seite. Geben Sie der Karte eine `id`, erhält das Skript
die Karte mit `getMapView("threejs-map")`.

Hier ist die Karte in der DSL geschrieben, und das Skript legt ein rotierendes Objekt ([three.js](https://threejs.org/)) auf die Koordinaten des Bahnhofs Tokio.
Auch wenn Sie die Karte verschieben oder zoomen, bleibt das Objekt am Bahnhof Tokio.

```mapconductor show-code
MapLibreMapView {
    id = "threejs-map"
    cameraPosition = MapCameraPosition(position = (35.6812, 139.7671), zoom = 16, tilt = 45)
    mapDesign = MapLibreDesign.OsmBrightJa
}
```

Skript (`script.ts`):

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

`threeMapObject.ts` legt die Zeichenfläche von three.js über die Karte, berechnet aus den Koordinaten der Karte die Position auf dem Bildschirm und setzt dort das Objekt.
