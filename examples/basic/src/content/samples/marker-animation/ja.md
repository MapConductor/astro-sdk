---
title: マーカーのアニメーション
description: 落ちてくる（Drop）・跳ねる（Bounce）。マーカーを押すとそのアニメーションが動きます。
category: marker
order: 1
---

`animation` に `MarkerAnimation.Drop` か `MarkerAnimation.Bounce` を書くと、地図に出たときに動きます。
イベントの中でマーカーの `animation` に代入すると、もう一度動きます（Android の `markerState.animate(...)` にあたります）。

```mapconductor show-code
MapLibreMapView {
    cameraPosition = MapCameraPosition(position = (35.6812, 139.7671), zoom = 15)

    Marker {
        id = "drop"
        position = (35.6830, 139.7650)
        icon = DefaultMarkerIcon(fillColor = "#2563eb", label = "Drop")
        animation = MarkerAnimation.Drop
        onClick { marker -> marker.animation = MarkerAnimation.Drop }
    }

    Marker {
        id = "bounce"
        position = (35.6795, 139.7692)
        icon = DefaultMarkerIcon(fillColor = "#dc2626", label = "Bounce")
        animation = MarkerAnimation.Bounce
        onClick { marker -> marker.animation = MarkerAnimation.Bounce }
    }
}
```
