---
title: Adding a three.js object
description: The map is written in the DSL, and the page's script places a three.js object at Tokyo Station's coordinates.
category: script
order: 1
---

For things the DSL can't write, combine it with the page's script. Give the map an `id`, and the script can get that map with
`getMapView("threejs-map")`.

Here the map is written in the DSL, and the script lays a rotating object ([three.js](https://threejs.org/)) over it at Tokyo Station's coordinates.
When you move or zoom the map, the object stays on Tokyo Station.

```mapconductor show-code
MapLibreMapView {
    id = "threejs-map"
    cameraPosition = MapCameraPosition(position = (35.6812, 139.7671), zoom = 16, tilt = 45)
    mapDesign = MapLibreDesign.OsmBrightJa
}
```

The script (`script.ts`):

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

`threeMapObject.ts` lays a three.js canvas over the map, works out the screen position from the map's coordinates, and places the object there.
