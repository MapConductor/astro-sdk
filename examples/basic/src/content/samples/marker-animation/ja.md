---
title: マーカーのアニメーション
description: 落ちてくる（Drop）・跳ねる（Bounce）。マーカーを押すとそのアニメーションが動きます。
category: marker
order: 1
---

`animation` に `MarkerAnimation.Drop` か `MarkerAnimation.Bounce` を書くと、地図に出たときに動きます。
マーカーを押したときに `animation` を代入し直すと、もう一度動きます。

```mapconductor show-code
// MapLibre の地図ビュー
MapLibreMapView {
    // 最初のカメラ: 中心の (緯度, 経度) と zoom（大きいほど拡大）
    cameraPosition = MapCameraPosition(position = (35.6812, 139.7671), zoom = 15)

    // 上から落ちてくるマーカー
    Marker {
        id = "drop"  // マーカーの名前
        position = (35.6830, 139.7650)  // 置く場所 (緯度, 経度)
        icon = DefaultMarkerIcon(fillColor = "#2563eb", label = "Drop")  // 青いピン
        animation = MarkerAnimation.Drop  // 地図に出たときに上から落ちてくる
        // 押されたら、そのマーカーの animation を代入し直す → もう一度動く
        // marker.animation のように、届いたマーカーのプロパティに直接代入できる
        onClick { marker -> marker.animation = MarkerAnimation.Drop }
    }

    // 跳ねるマーカー
    Marker {
        id = "bounce"  // マーカーの名前
        position = (35.6795, 139.7692)
        icon = DefaultMarkerIcon(fillColor = "#dc2626", label = "Bounce")  // 赤いピン
        animation = MarkerAnimation.Bounce  // 地図に出たときに跳ねる
        // 押されたら、もう一度跳ねさせる
        onClick { marker -> marker.animation = MarkerAnimation.Bounce }
    }
}
```
