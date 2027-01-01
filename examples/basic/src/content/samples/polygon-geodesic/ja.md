---
title: 測地線の多角形
description: 同じ三角形を、直線の辺（青）と測地線の辺（橙）で描きます。押すとその名前を出します。
category: shape
order: 2
---

同じ 3 点を結ぶ三角形を、辺が直線のもの（青）と測地線のもの（橙、`geodesic = true`）の 2 つ重ねます。
押すと、押した場所に吹き出しを出します。

```mapconductor show-code
// MapLibre の地図ビュー
MapLibreMapView {
    // 最初のカメラ: 中心の (緯度, 経度) と zoom
    // zoom = 2 は大西洋の両岸が入る広さ（0 で世界全体）
    cameraPosition = MapCameraPosition(position = (50.0, -20.0), zoom = 2)

    // 多角形が押された場所。最初は null（なし）
    var clickedAt = null
    // 押された多角形の id
    var clickedPolygon = null

    // 多角形（青）。辺は地図の上の直線
    Polygon {
        id = "straight"  // 多角形の名前
        // ロンドン・ニューヨーク・レイキャビクの 3 点。各点は (緯度, 経度)
        points = [(51.4700, -0.4543), (40.6413, -73.7781), (64.1466, -21.9426)]
        fillColor = "#2563eb33"  // 塗り。"#RRGGBBAA" の最後の 33 は薄い不透明度
        strokeColor = "#2563eb"  // 辺の色
        strokeWidth = 3.dp  // 辺の太さ（dp = 画面上の長さ）
        // 押されたとき。event.clicked は押した場所、event.state は押された多角形
        onClick { event ->
            clickedAt = event.clicked
            clickedPolygon = event.state.id  // 押された多角形の id
        }
    }

    // 同じ 3 点の多角形（橙）。こちらは辺が測地線
    Polygon {
        id = "geodesic"  // 多角形の名前
        points = [(51.4700, -0.4543), (40.6413, -73.7781), (64.1466, -21.9426)]
        geodesic = true  // 辺を地球上の最短経路（測地線）にする
        fillColor = "#ea580c33"  // 橙の薄い塗り
        strokeColor = "#ea580c"
        strokeWidth = 3.dp
        // 押されたら、同じように場所と id を覚える
        onClick { event ->
            clickedAt = event.clicked
            clickedPolygon = event.state.id
        }
    }

    // 多角形の無い所を押したら吹き出しを消す
    onMapClick { clickedAt = null }

    // 押されていたら、押された方の名前を吹き出しで出す
    if (clickedAt != null) {
        if (clickedPolygon == "geodesic") {  // 橙（測地線）の方なら
            // 吹き出し。マーカーでなく場所に付ける
            InfoBubble {
                position = clickedAt  // 押した場所に出す
                // 中身は Markdown（**…** は太字）
                content { **測地線の多角形**（橙） }
            }
        } else {  // それ以外（青の方）なら
            InfoBubble {
                position = clickedAt  // 押した場所に出す
                content { **直線の多角形**（青） }
            }
        }
    }
}
```

2 つが重なる所を押すと、上に描かれている方が選ばれます。
