---
title: TomTom の地図
description: 地図のプロバイダを TomTom に替えます。地図ビューの名前とデザインを替えるだけで、中身の書き方は同じです。
category: provider
order: 5
---

`@mapconductor/astro-for-tomtom` を入れると、`TomTomMapView` が使えます。マーカーや吹き出しなど、地図の中の書き方は MapLibre と同じです。

```sh
npm install @mapconductor/astro-for-tomtom
```

TomTom の地図には API キーが要ります。キーは Markdown に書かず、サイトの `.env` に `PUBLIC_TOMTOM_API_KEY` として置きます。ビルドがそこから読みます。
キーはブラウザに届くので、使えるサイトを自分のドメインに絞っておきます。

```sh
# .env（リポジトリには入れない）
PUBLIC_TOMTOM_API_KEY=…
```

```mapconductor show-code
TomTomMapView {
    cameraPosition = MapCameraPosition(position = (35.6812, 139.7671), zoom = 14)
    mapDesign = TomTomMapDesign.Standard

    var selected = null

    Marker {
        id = "tokyo-station"
        position = (35.6812, 139.7671)
        icon = DefaultMarkerIcon(fillColor = "#e60012", label = "駅")
        onClick { marker -> selected = marker }
    }

    onMapClick { selected = null }

    if (selected != null) {
        InfoBubble {
            marker = selected
            content { **東京駅** }
        }
    }
}
```

`TomTomMapView2D` も使えます。
