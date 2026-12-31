---
title: Cesium の地図
description: 地図のプロバイダを Cesium に替えます。地図ビューの名前とデザインを替えるだけで、中身の書き方は同じです。
category: provider
order: 13
---

`@mapconductor/astro-for-cesium` を入れると、`CesiumMapView` が使えます。マーカーや吹き出しなど、地図の中の書き方は MapLibre と同じです。

```sh
npm install @mapconductor/astro-for-cesium
```

API キーは要りません。

```mapconductor show-code
CesiumMapView {
    cameraPosition = MapCameraPosition(position = (35.6812, 139.7671), zoom = 14)
    mapDesign = CesiumDesign.Default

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

Cesium の Workers などのファイルは、入れた `cesium` と同じ版を Cesium の CDN から読み込みます。
