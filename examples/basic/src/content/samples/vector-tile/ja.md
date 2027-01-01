---
title: ベクタータイル
description: MapLibre のスタイル（style.json）でベクタータイルを描きます。データは PMTiles のファイルを直接読みます。
category: extension
order: 8
---

`VectorTileLayer` は、MapLibre のスタイル（`style.json`）に従って、ベクタータイルを地図の上に描きます。
スタイルはこのドキュメントの隣に置いたファイル（`florence.style.json`）で、色や線の太さはそこで決めます。

```sh
npm install @mapconductor/astro-vectortile
```

データは Protomaps が公開しているフィレンツェの地図（PMTiles）で、スタイルの中で `pmtiles://` に続けて場所を書いています。タイルサーバーは要りません。

```mapconductor show-code
// MapLibre の地図ビュー
MapLibreMapView {
    // 最初のカメラ: 中心の (緯度, 経度) と zoom（大きいほど拡大）
    // ここではフィレンツェ
    cameraPosition = MapCameraPosition(position = (43.7696, 11.2558), zoom = 14)

    // ベクタータイルを描くレイヤー（astro-vectortile）
    VectorTileLayer {
        // MapLibre のスタイル（style.json）。この文書の隣のファイル
        // データの場所・色・線の太さは、すべてこのファイルの中で決める
        style = "./florence.style.json"
    }
}
```

スタイルの `sources` はこう書いています。

```json
"sources": {
  "protomaps": {
    "type": "vector",
    "url": "pmtiles://https://pmtiles.io/protomaps(vector)ODbL_firenze.pmtiles"
  }
}
```

データ：© OpenStreetMap contributors（Protomaps）。
