---
title: ArcGIS の地図
description: 地図のプロバイダを ArcGIS に替えます。地図ビューの名前を替えるだけで、中身の書き方は同じです。
category: provider
order: 1
---

地図のプロバイダは、地図ビューの名前で選びます。`MapLibreMapView` を `ArcGISMapView` に替えると、同じマーカーや図形が ArcGIS の地図に載ります。

## 準備

ArcGIS のプロバイダを入れます。地図のライブラリ（`@arcgis/core`）はプロバイダと一緒に入ります。

```sh
npm install @mapconductor/astro-for-arcgis
```

ArcGIS の地図には API キーが要ります。キーは Markdown に書かず、サイトの `.env` に `PUBLIC_ARCGIS_API_KEY` として置きます。ビルドがそこから読みます。

```sh
# .env（リポジトリには入れない）
PUBLIC_ARCGIS_API_KEY=…
```

キーはブラウザに届きます（ArcGIS の Web 地図はどれも同じです）。ArcGIS Location Platform の設定で、キーを使えるサイトを自分のドメインに絞っておきます。

## 3D の地図（ArcGISMapView）

`ArcGISMapView` は地球儀の 3D 地図です。`tilt` を付けると斜めから見下ろします。デザインは `ArcGISDesign` から選びます。

```mapconductor show-code
// ArcGIS の 3D の地図ビュー（地球儀）。名前を替えるだけでプロバイダが替わる
ArcGISMapView {
    // 最初のカメラ: 中心の (緯度, 経度)、zoom（大きいほど拡大）、
    // tilt は真上から何度傾けて見るか（60 で斜めから見下ろす）
    cameraPosition = MapCameraPosition(position = (35.6586, 139.7454), zoom = 15, tilt = 60)
    // 地図のデザイン。ArcGISDesign から選ぶ（Streets は道路地図）
    mapDesign = ArcGISDesign.Streets

    // 東京タワーのマーカー。; で区切ると 1 行に書ける
    // position は (緯度, 経度)、icon は標準のピンに「塔」の文字
    Marker { position = (35.6586, 139.7454); icon = DefaultMarkerIcon(label = "塔") }
}
```

## 2D の地図（ArcGISMapView2D）

`ArcGISMapView2D` は平面の地図です。マーカーを押すと吹き出しが開きます。

```mapconductor show-code
// ArcGIS の平面（2D）の地図ビュー
ArcGISMapView2D {
    // 最初のカメラ: 中心の (緯度, 経度) と zoom（大きいほど拡大）
    cameraPosition = MapCameraPosition(position = (35.6812, 139.7671), zoom = 14)
    // 明るい灰色のデザイン
    mapDesign = ArcGISDesign.LightGray

    // var は地図が覚えておく値。ここでは選ばれているマーカー
    // null は「何も選んでいない」
    var selected = null

    // 東京駅のマーカー
    Marker {
        id = "station"  // マーカーの名前
        position = (35.6812, 139.7671)  // 置く場所 (緯度, 経度)
        // 標準のピン。fillColor は塗り色、label はピンの中の文字、
        // labelTextColor はその文字の色
        icon = DefaultMarkerIcon(fillColor = Color.Red, label = "駅", labelTextColor = Color.White)
        // 押されたマーカー（marker）を selected に入れる
        onClick { marker -> selected = marker }
    }

    // 地図のマーカー以外の所が押されたら、選択を外す
    onMapClick { selected = null }

    // selected が null でない間だけ吹き出しを出す
    if (selected != null) {
        // 吹き出し
        InfoBubble {
            marker = selected  // どのマーカーに付けるか
            // 吹き出しの中身。{ } の中は Markdown（**…** は太字）
            content { **東京駅** — ArcGIS の 2D 地図でも、吹き出しの書き方は同じです。 }
        }
    }
}
```
