---
title: 線を押す
description: 測地線（赤）と直線（青）。線を押すと、押した場所にその色のマーカーを置きます。
category: shape
order: 1
---

羽田 → サンフランシスコ → ホノルルを、測地線（`geodesic = true`、赤）と直線（青）で結びます。
線の `onClick` には、押したときの情報（`event`）が届きます。`event.clicked` が押した場所、`event.state` が押された線です（`event.state.id` でその線の `id` が分かります）。

```mapconductor show-code
// MapLibre の地図ビュー
MapLibreMapView {
    // 最初のカメラ: 中心の (緯度, 経度) と zoom（大きいほど拡大）
    cameraPosition = MapCameraPosition(position = (35.5489, 139.7841), zoom = 4)

    // 線が押された場所。最初は null（まだ押されていない）
    var clickedAt = null
    // 押された線の id
    var clickedLine = null

    // 測地線の折れ線（赤）。points の点を順につなぐ
    Polyline {
        id = "geodesic"  // 線の名前。押されたときに、どちらの線かを見分けるのに使う
        // 羽田 → サンフランシスコ → ホノルル。各点は (緯度, 経度)
        points = [(35.5494, 139.7798), (37.6213, -122.3790), (21.3187, -157.9225)]
        geodesic = true  // 点の間を地球上の最短経路（測地線）で結ぶ
        strokeColor = Color.Red  // 線の色
        strokeWidth = 4.dp  // 線の太さ（dp = 画面上の長さ）
        // 線が押されたとき。event に押したときの情報が届く
        // event.clicked は押した場所、event.state は押された線
        onClick { event ->
            clickedAt = event.clicked
            clickedLine = event.state.id  // 押された線の id
        }
    }

    // 同じ 3 点を直線で結ぶ折れ線（青）。geodesic を書かないと直線
    Polyline {
        id = "straight"  // 線の名前
        points = [(35.5494, 139.7798), (37.6213, -122.3790), (21.3187, -157.9225)]
        strokeColor = Color.Blue  // 青
        strokeWidth = 4.dp
        // 押されたら、同じように場所と id を覚える
        onClick { event ->
            clickedAt = event.clicked
            clickedLine = event.state.id
        }
    }

    // 線の無い所を押したら、置いたマーカーを消す
    onMapClick { clickedAt = null }

    // 線が押されていたら、押した場所にマーカーを置く
    if (clickedAt != null) {
        // 押されたのが測地線なら赤、そうでなければ青のマーカー
        // ; で区切って 1 行に書いている。position には var の場所を渡す
        if (clickedLine == "geodesic") {
            Marker { id = "clicked"; position = clickedAt; icon = DefaultMarkerIcon(fillColor = Color.Red) }
        } else {
            Marker { id = "clicked"; position = clickedAt; icon = DefaultMarkerIcon(fillColor = Color.Blue) }
        }
    }
}
```

測地線は地球の上での最短経路です。地図の上では、高緯度へ膨らんだ曲線に見えます。
