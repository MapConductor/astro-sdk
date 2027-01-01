---
title: 画像のマーカー
description: ImageIcon で、画像ファイルをマーカーのアイコンにします。
category: marker
order: 3
---

`ImageIcon` には、マーカーに使う画像を渡します。

- Markdown と同じフォルダーに置いた画像は `"./pin-red.png"` のように相対パスで書きます。ビルドがサイトのファイルとして配信します。
- `https://` の URL も書けます。その場合は、画像のサーバーが CORS で読み込みを許可している必要があります。
- 画像は `iconSize` の大きさの正方形に描かれます。縦横比が違う画像は、余白を透明にして正方形にしておきます。
- `anchor` は、画像のどの点を地図上の位置に合わせるかの指定です。画像の幅と高さに対する割合で、`Offset(0.5, 1.0)` は下端の中央（ピンの先）です。
- `label` を付けると、文字を画像に重ねます。

赤いピンをクリックすると、色が順に変わります。

```mapconductor show-code
// MapLibre の地図ビュー
MapLibreMapView {
    // 最初のカメラ: 中心の (緯度, 経度) と zoom（大きいほど拡大）
    cameraPosition = MapCameraPosition(position = (35.6812, 139.7671), zoom = 14)
    // 地名が日本語の明るい地図
    mapDesign = MapLibreDesign.OsmBrightJa

    // 東京駅のマーカーのアイコン。押すたびに差し替えるので var にしておく
    // ImageIcon は画像のアイコン。1 つめは画像ファイル（この文書からの相対パス）
    // iconSize は画像を描く正方形の一辺（dp = 画面上の長さ）
    // anchor は画像のどの点を位置に合わせるか。幅・高さに対する割合で、
    // Offset(0.5, 1.0) は下端の中央（ピンの先）
    var station = ImageIcon("./pin-red.png", iconSize = 48.dp, anchor = Offset(0.5, 1.0))
    // いまの色を覚えておく値。"red" → "blue" → "green" の順に回す
    var color = "red"

    // 押すと最初の状態（赤いピン）に戻すボタン
    ResetButton {}

    // 東京駅のマーカー。押すと色が変わる
    Marker {
        id = "station"  // マーカーの名前
        position = (35.6812, 139.7671)  // 置く場所 (緯度, 経度)
        icon = station  // 上の var のアイコンを使う
        // 押されたら、いまの色を見て次の色の画像に差し替える
        // == は「等しい」。if / else if / else で 3 通りに分ける
        onClick {
            if (color == "red") {  // 赤なら青へ
                color = "blue"
                station = ImageIcon("./pin-blue.png", iconSize = 48.dp, anchor = Offset(0.5, 1.0))
            } else if (color == "blue") {  // 青なら緑へ
                color = "green"
                station = ImageIcon("./pin-green.png", iconSize = 48.dp, anchor = Offset(0.5, 1.0))
            } else {  // それ以外（緑）なら赤へ
                color = "red"
                station = ImageIcon("./pin-red.png", iconSize = 48.dp, anchor = Offset(0.5, 1.0))
            }
        }
    }
    // 皇居のマーカー。label を付けると画像に文字を重ねる
    // labelPosition はラベルの位置（"横 縦"）。"center bottom" はピンの下
    Marker {
        position = (35.6852, 139.7528)
        icon = ImageIcon("./pin-blue.png", iconSize = 40.dp, anchor = Offset(0.5, 1.0), label = "皇居", labelPosition = "center bottom")
    }
    // 銀座のマーカー（緑の画像）
    Marker {
        position = (35.6745, 139.7700)
        icon = ImageIcon("./pin-green.png", iconSize = 40.dp, anchor = Offset(0.5, 1.0), label = "銀座", labelPosition = "center bottom")
    }
}
```
