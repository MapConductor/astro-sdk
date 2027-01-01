---
title: マーカーのラベル位置
description: DefaultMarkerIcon の labelPosition で、ラベルをピンの上下左右に置きます。
category: marker
order: 2
---

`DefaultMarkerIcon` の `labelPosition` は、ラベルを置く位置を `"横 縦"` の 2 語で指定します。
横は `left` / `center` / `right`、縦は `top` / `center` / `bottom` です。
信州大学（松本）の周りに 9 通りを並べました。

```mapconductor show-code
// MapLibre の地図ビュー
MapLibreMapView {
    // 最初のカメラ: 中心の (緯度, 経度) と zoom（大きいほど拡大）
    cameraPosition = MapCameraPosition(position = (36.2526, 137.9828), zoom = 14)
    // 地名が日本語の明るい地図
    mapDesign = MapLibreDesign.OsmBrightJa

    // 3 行 × 3 列にマーカーを並べる。; で区切ると 1 行に書ける
    // labelPosition はラベルを置く位置。"横 縦" の 2 語
    // （横: left / center / right、縦: top / center / bottom）
    // 上の段: ラベルをピンの上（top）に置く
    Marker { position = (36.2566, 137.9758); icon = DefaultMarkerIcon(label = "left top", labelPosition = "left top") }
    Marker { position = (36.2566, 137.9828); icon = DefaultMarkerIcon(label = "center top", labelPosition = "center top") }
    Marker { position = (36.2566, 137.9898); icon = DefaultMarkerIcon(label = "right top", labelPosition = "right top") }
    // 中の段: 縦が center。"center center"（既定）だけはラベルがピンの中に入る
    Marker { position = (36.2526, 137.9758); icon = DefaultMarkerIcon(label = "left center", labelPosition = "left center") }
    Marker { position = (36.2526, 137.9828); icon = DefaultMarkerIcon(label = "信", labelPosition = "center center") }
    Marker { position = (36.2526, 137.9898); icon = DefaultMarkerIcon(label = "right center", labelPosition = "right center") }
    // 下の段: ラベルをピンの下（bottom）に置く
    Marker { position = (36.2486, 137.9758); icon = DefaultMarkerIcon(label = "left bottom", labelPosition = "left bottom") }
    Marker { position = (36.2486, 137.9828); icon = DefaultMarkerIcon(label = "center bottom", labelPosition = "center bottom") }
    Marker { position = (36.2486, 137.9898); icon = DefaultMarkerIcon(label = "right bottom", labelPosition = "right bottom") }
}
```

`"center center"`（既定）だけはラベルがピンの中に入ります。中に入る文字は 1〜2 文字が目安です。
