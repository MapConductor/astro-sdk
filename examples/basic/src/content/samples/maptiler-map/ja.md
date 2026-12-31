---
title: MapTiler の地図
description: 地図のプロバイダを MapTiler に替えます。地図ビューの名前とデザインを替えるだけで、中身の書き方は同じです。
category: provider
order: 6
---

`@mapconductor/astro-for-maptiler` を入れると、`MapTilerMapView` が使えます。マーカーや吹き出しなど、地図の中の書き方は MapLibre と同じです。

```sh
npm install @mapconductor/astro-for-maptiler
```

MapTiler の地図には API キーが要ります。キーは Markdown に書かず、サイトの `.env` に `PUBLIC_MAPTILER_API_KEY` として置きます。ビルドがそこから読みます。
キーはブラウザに届くので、使えるサイトを自分のドメインに絞っておきます。

```sh
# .env（リポジトリには入れない）
PUBLIC_MAPTILER_API_KEY=…
```

```mapconductor show-code
MapTilerMapView {
    cameraPosition = MapCameraPosition(position = (35.6812, 139.7671), zoom = 14)
    mapDesign = MapTilerDesign.Streets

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

`MapTilerMapView2D` も使えます。
