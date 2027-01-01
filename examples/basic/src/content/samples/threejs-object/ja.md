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
// MapLibre の地図ビュー。立体はこのページのスクリプトが重ねる
MapLibreMapView {
    id = "threejs-map"  // スクリプトが getMapView で名指しする名前
    // 最初のカメラ: 中心の (緯度, 経度)、zoom（大きいほど拡大）、
    // tilt は真上から何度傾けて見るか（45 で斜めから見下ろす）
    cameraPosition = MapCameraPosition(position = (35.6812, 139.7671), zoom = 16, tilt = 45)
    // 地名が日本語の明るい地図
    mapDesign = MapLibreDesign.OsmBrightJa
}
```

スクリプト（`script.ts`）:

```ts
// 座標（GeoPoint）を作る関数
import { createGeoPoint } from '@mapconductor/js-sdk-core';
// 文書の中の地図ビューを id で取る関数
import { getMapView } from '@mapconductor/astro-sdk/client';
// three.js の立体を地図に重ねる（同じフォルダのファイル）
import { mountThreeMapObject } from './threeMapObject';

// 立体を置く場所。スクリプトでは緯度・経度を名前で書く
const TOKYO_STATION = createGeoPoint({ latitude: 35.6812, longitude: 139.7671 });

async function start() {
  // DSL で id = "threejs-map" と書いた地図ビュー
  const map = getMapView('threejs-map');
  // 地図ビューの要素が使えるようになるまで待つ
  await customElements.whenDefined(map.localName);
  // 地図の読み込みが終わるまで待つ
  await map.loaded;
  // 地図の状態（map.state）と場所を渡して、立体を置く
  mountThreeMapObject(map.state, TOKYO_STATION);
}
void start();
```

`threeMapObject.ts` は、three.js の画面を地図の上に重ね、地図の座標から画面の位置を求めて立体を置きます。
