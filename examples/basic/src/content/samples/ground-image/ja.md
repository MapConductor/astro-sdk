---
title: 地面に画像を貼る
description: 2 つの角（南西・北東）を決めて、空中写真を地面に貼ります。
category: layer
order: 2
---

`GroundImage` は、画像を地図の上の長方形（`bounds`）に貼ります。`imageUrl` の相対パスは、このドキュメントのある場所から解決されます。
エスワティニ大学の空中写真を貼り、その枠を線で囲みました。

```mapconductor show-code
// MapLibre の地図ビュー
MapLibreMapView {
    // 最初のカメラ: 中心の (緯度, 経度) と zoom（大きいほど拡大）
    // エスワティニ大学のあたり。南緯なので緯度が負
    cameraPosition = MapCameraPosition(position = (-26.4792, 31.3062), zoom = 15)

    // 画像を地面の長方形に貼る
    GroundImage {
        // 貼る範囲。南西（southWest）と北東（northEast）の 2 つの角を (緯度, 経度) で
        bounds = GeoRectBounds(southWest = (-26.484901, 31.299598), northEast = (-26.473569, 31.312881))
        imageUrl = "./university_of_eswatini.png"  // 貼る画像。相対パスはこの文書の場所から
        opacity = 1.0  // 不透明度（0〜1）。1.0 は透かさない
    }

    // 画像の枠を赤い線で囲む
    Polyline {
        // 四隅を順にたどり、最後に始めの点へ戻って閉じる
        points = [(-26.473569, 31.312881), (-26.473569, 31.299598), (-26.484901, 31.299598), (-26.484901, 31.312881), (-26.473569, 31.312881)]
        strokeColor = "#ff0000"  // 赤（"#RRGGBB"）
        strokeWidth = 2.dp  // 線の太さ（dp = 画面上の長さ）
    }
}
```
