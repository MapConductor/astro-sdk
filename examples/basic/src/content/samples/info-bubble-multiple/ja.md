---
title: 複数の吹き出し
description: 3 か所それぞれに吹き出しを付けます。マーカーで開け閉めし、地図を押すと全部閉じます。
category: bubble
order: 3
---

サンフランシスコの 3 か所に、それぞれの吹き出しを付けます。最初は全部開いています。
吹き出しごとに `var` を 1 つ持ち、`if` で出し分けます。

```mapconductor show-code
// MapLibre の地図ビュー
MapLibreMapView {
    // 最初のカメラ: 中心の (緯度, 経度) と zoom（大きいほど拡大）
    cameraPosition = MapCameraPosition(position = (37.7955, -122.4300), zoom = 12)

    // 吹き出しごとに、開いているかどうかを覚えておく var を 1 つずつ持つ
    // true（開いている）/ false（閉じている）。最初は全部開いている
    var bridgeOpen = true
    var towerOpen = true
    var pierOpen = true

    // 1: ゴールデンゲートブリッジ
    Marker {
        id = "golden-gate-bridge"  // マーカーの名前。下の InfoBubble がこれで名指しする
        position = (37.8199, -122.4783)  // (緯度, 経度)
        icon = DefaultMarkerIcon(fillColor = "#dc2626", label = "1")  // 赤いピンに「1」
        // 押されたら開閉を切り替える
        // 開いていれば false に、閉じていれば true にする
        onClick {
            if (bridgeOpen) { bridgeOpen = false } else { bridgeOpen = true }
        }
    }
    // 2: コイトタワー（押すと towerOpen を切り替える）
    Marker {
        id = "coit-tower"  // マーカーの名前
        position = (37.8024, -122.4058)
        icon = DefaultMarkerIcon(fillColor = "#2563eb", label = "2")
        onClick {
            if (towerOpen) { towerOpen = false } else { towerOpen = true }
        }
    }
    // 3: ピア 39（押すと pierOpen を切り替える）
    Marker {
        id = "pier-39"  // マーカーの名前
        position = (37.8087, -122.4098)
        icon = DefaultMarkerIcon(fillColor = "#16a34a", label = "3")
        onClick {
            if (pierOpen) { pierOpen = false } else { pierOpen = true }
        }
    }

    // 地図のマーカー以外の所が押されたら、全部閉じる
    // 1 回のイベントでの変更は、まとめて 1 回だけ書き直される
    onMapClick {
        bridgeOpen = false
        towerOpen = false
        pierOpen = false
    }

    // bridgeOpen が true の間だけ、1 の吹き出しを出す
    if (bridgeOpen) {
        InfoBubble {
            marker = "golden-gate-bridge"  // マーカーを id（文字列）で名指しする
            // 中身は Markdown（**…** は太字）
            content { **Golden Gate Bridge** }
        }
    }
    // 2 の吹き出し
    if (towerOpen) {
        InfoBubble {
            marker = "coit-tower"
            content { **Coit Tower** }
        }
    }
    // 3 の吹き出し
    if (pierOpen) {
        InfoBubble {
            marker = "pier-39"
            content { **Pier 39** }
        }
    }
}
```
