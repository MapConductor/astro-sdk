---
title: three.js の立体を重ねる
description: 地図は DSL で書き、three.js の立体はページのスクリプトで東京駅の座標に置きます。
category: script
order: 1
---

DSL で書けないものは、ページのスクリプトと組み合わせます。地図の `id` を決めておくと、スクリプトから
`getMapView("threejs-map")` でその地図を取れます。

ここでは地図を DSL で書き、回転する立体（[three.js](https://threejs.org/)）をスクリプトで東京駅の座標に重ねます。
地図を動かしたりズームしたりしても、立体は東京駅に付いてきます。

```mapconductor show-code
MapLibreMapView {
    id = "threejs-map"
    cameraPosition = MapCameraPosition(position = (35.6812, 139.7671), zoom = 16, tilt = 45)
    mapDesign = MapLibreDesign.OsmBrightJa
}
```

スクリプト（`script.ts`）:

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

`threeMapObject.ts` は、three.js の画面を地図の上に重ね、地図の座標から画面の位置を求めて立体を置きます。
