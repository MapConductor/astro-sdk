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
ArcGISMapView {
    cameraPosition = MapCameraPosition(position = (35.6586, 139.7454), zoom = 15, tilt = 60)
    mapDesign = ArcGISDesign.Streets

    Marker { position = (35.6586, 139.7454); icon = DefaultMarkerIcon(label = "塔") }
}
```

## 2D の地図（ArcGISMapView2D）

`ArcGISMapView2D` は平面の地図です。マーカーを押すと吹き出しが開きます。

```mapconductor show-code
ArcGISMapView2D {
    cameraPosition = MapCameraPosition(position = (35.6812, 139.7671), zoom = 14)
    mapDesign = ArcGISDesign.LightGray

    var selected = null

    Marker {
        id = "station"
        position = (35.6812, 139.7671)
        icon = DefaultMarkerIcon(fillColor = Color.Red, label = "駅", labelTextColor = Color.White)
        onClick { marker -> selected = marker }
    }

    onMapClick { selected = null }

    if (selected != null) {
        InfoBubble {
            marker = selected
            content { **東京駅** — ArcGIS の 2D 地図でも、吹き出しの書き方は同じです。 }
        }
    }
}
```
