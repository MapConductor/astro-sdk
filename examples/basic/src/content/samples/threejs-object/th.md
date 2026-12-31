---
title: ซ้อนวัตถุ 3 มิติของ three.js
description: เขียนแผนที่ด้วย DSL และวางวัตถุ 3 มิติของ three.js ที่พิกัดของสถานีโตเกียวด้วยสคริปต์ของหน้า
category: script
order: 1
---

สิ่งที่เขียนด้วย DSL ไม่ได้ ให้ใช้ร่วมกับสคริปต์ของหน้า ถ้ากำหนด `id` ของแผนที่ไว้ สคริปต์จะเรียกแผนที่นั้นได้ด้วย
`getMapView("threejs-map")`

ในที่นี้เขียนแผนที่ด้วย DSL แล้วใช้สคริปต์ซ้อนวัตถุ 3 มิติที่หมุนอยู่ ([three.js](https://threejs.org/)) ไว้ที่พิกัดของสถานีโตเกียว
แม้จะเลื่อนหรือซูมแผนที่ วัตถุก็จะติดตามสถานีโตเกียวไปด้วย

```mapconductor show-code
MapLibreMapView {
    id = "threejs-map"
    cameraPosition = MapCameraPosition(position = (35.6812, 139.7671), zoom = 16, tilt = 45)
    mapDesign = MapLibreDesign.OsmBrightJa
}
```

สคริปต์ (`script.ts`):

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

`threeMapObject.ts` จะซ้อนหน้าจอของ three.js ไว้บนแผนที่ หาตำแหน่งบนหน้าจอจากพิกัดของแผนที่ แล้ววางวัตถุ 3 มิติไว้
