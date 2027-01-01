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
// MapLibre map view. This page's script overlays the 3D object
MapLibreMapView {
    id = "threejs-map"  // The name the script refers to with getMapView
    // Initial camera: the center as (lat, lng), zoom (higher = closer),
    // and tilt, how many degrees from straight down (45 looks down at an angle)
    cameraPosition = MapCameraPosition(position = (35.6812, 139.7671), zoom = 16, tilt = 45)
    // A bright map with place names in Japanese
    mapDesign = MapLibreDesign.OsmBrightJa
}
```

The script (`script.ts`):

```ts
// A function that makes a coordinate (GeoPoint)
import { createGeoPoint } from '@mapconductor/js-sdk-core';
// A function that gets a map view in the document by id
import { getMapView } from '@mapconductor/astro-sdk/client';
// Overlays the three.js object on the map (a file in the same folder)
import { mountThreeMapObject } from './threeMapObject';

// Where to put the object. In a script, latitude and longitude are written by name
const TOKYO_STATION = createGeoPoint({ latitude: 35.6812, longitude: 139.7671 });

async function start() {
  // The map view written as id = "threejs-map" in the DSL
  const map = getMapView('threejs-map');
  // Wait until the map view element is ready to use
  await customElements.whenDefined(map.localName);
  // Wait until the map has finished loading
  await map.loaded;
  // Pass the map state (map.state) and the place to put the object
  mountThreeMapObject(map.state, TOKYO_STATION);
}
void start();
```

`threeMapObject.ts` lays a three.js canvas over the map, works out the screen position from the map's coordinates, and places the object there.
