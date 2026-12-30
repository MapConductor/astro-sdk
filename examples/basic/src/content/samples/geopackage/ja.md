---
title: GeoPackage
description: 1 つの .gpkg ファイルから、空中写真のタイルと、建物・道路・線路などの地物を重ねて表示します。
category: extension
order: 7
---

GeoPackage（`.gpkg`）は、地図のタイルや地物（建物・道路など）を 1 つのファイルにまとめる形式です。
サーバーを用意しなくても、ファイルを置くだけで地図に出せます。ブラウザはファイル全体ではなく、見えている所に要る部分だけを読みます。

```sh
npm install @mapconductor/astro-geopackage @mapconductor/astro-vectortile
```

このページの `tokyo-station.gpkg`（約 4 MB）には、東京駅のまわりの 2 種類のデータが入っています。

- `tokyo_station`：空中写真のタイル。`GeoPackageRasterLayer` で表示します。
- `building` `road` `railway` `waterarea` `label`：地物。`VectorTileLayer` で、色や線の太さを決めたスタイル（`features.style.json`）を付けて表示します。

```mapconductor show-code
MapLibreMapView {
    cameraPosition = MapCameraPosition(position = (35.6812, 139.7671), zoom = 15)

    GeoPackageRasterLayer {
        url = "./tokyo-station.gpkg"
        table = "tokyo_station"
        attribution = "出典：[国土地理院](https://maps.gsi.go.jp/development/ichiran.html)"
    }

    VectorTileLayer {
        style = "./features.style.json"
        zIndex = 1
    }
}
```

## 地物のスタイル

`features.style.json` は MapLibre のスタイルです。データの場所は `geopackage://` に続けて書きます。このドキュメントの隣のファイルなら `./` から書けます。

```json
"sources": {
  "gpkg": { "type": "vector", "url": "geopackage://./tokyo-station.gpkg" }
},
"layers": [
  { "id": "building-0", "type": "fill", "source": "gpkg", "source-layer": "building",
    "paint": { "fill-color": "#f59e0b", "fill-opacity": 0.45 } }
]
```

`source-layer` には GeoPackage の表の名前（`building` など）を書きます。

大量のデータを載せたいときも GeoPackage が向いています。数百 MB のファイルでも、見えている所に要る部分だけを読むので、ページを開いてすぐ表示されます（地物はファイルの中で場所の近い順に並べておくと速くなります）。

データ：国土地理院（シームレス空中写真、ベクトルタイル提供実験）を加工して作成。
