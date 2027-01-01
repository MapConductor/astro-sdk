---
title: GeoJSON の基本
description: ドキュメントの隣に置いた GeoJSON ファイルを読み込み、穴のあるポリゴンを描きます。
category: extension
order: 1
---

`@mapconductor/astro-geojson` を入れると、`GeoJSONLayer` が使えます。astro.config に書き足すものはありません。
`source` に GeoJSON ファイルを書きます。相対パスは、このドキュメントのある場所から解決されます。
ここでは、ドバイの穴が 2 つあるポリゴン（`./dubai.geojson`）を描きます。

```sh
npm install @mapconductor/astro-geojson
```

```mapconductor show-code
// MapLibre の地図ビュー
MapLibreMapView {
    // 最初のカメラ: 中心の (緯度, 経度) と zoom（大きいほど拡大）
    // ここではドバイ
    cameraPosition = MapCameraPosition(position = (25.255377, 55.3089185), zoom = 13)

    // GeoJSON のファイルを読み込んで描くレイヤー（astro-geojson）
    GeoJSONLayer {
        source = "./dubai.geojson"  // GeoJSON ファイル。相対パスはこの文書の場所から
        // 面の塗り。"#RRGGBBAA" の最後の 2 桁が不透明度（7f でおよそ半透明）
        fillColor = "#3bb2d07f"
        strokeColor = "#1d7082"  // 輪郭の線の色
        strokeWidth = 2  // 輪郭の線の太さ（画面上の px）
    }
}
```

色は `"#rrggbbaa"` の最後の 2 桁が不透明度です（`7f` でおよそ半透明）。
