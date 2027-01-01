---
title: 吹き出しの基本
description: マーカーに文字だけの吹き出しを付けます。最初から開いていて、マーカーで開き、地図で閉じます。
category: bubble
order: 1
---

サンフランシスコにマーカーを 1 つ置き、文字だけの吹き出しを付けます。吹き出しは最初から開いています。
`var selected` の初期値をマーカーの `id`（文字列）にしておくと、最初から開いた状態になります。

```mapconductor show-code
// MapLibre の地図ビュー。{ } の中に載せるものを書く
MapLibreMapView {
    // 最初に表示する場所と拡大率（カメラの初期位置）
    // position は地図の中心 (緯度, 経度)。北緯・東経が正、南緯・西経は負
    // zoom は 0 で世界全体、1 増えるごとに 2 倍に拡大
    // ここではサンフランシスコの街全体が入る 10
    cameraPosition = MapCameraPosition(position = (37.7749, -122.4194), zoom = 10)

    // var は地図が覚えておく値。ここでは吹き出しを開いているマーカー
    // 初期値にマーカーの id（文字列）を書くと、そのマーカーが選ばれた状態で始まる
    // → 最初から吹き出しが開いている
    var selected = "simple-text-bubble"

    // 押すと、地図を書いたとおりの状態に戻すボタン（右上に出る）
    ResetButton {}

    // マーカー（ピン）
    Marker {
        id = "simple-text-bubble"  // マーカーの名前。上の var の初期値と同じ
        position = (37.7749, -122.4194)  // 置く場所 (緯度, 経度)。西経は負の数
        // 標準のピン。fillColor は塗り色（"#RRGGBB"）、label はピンの中の文字、
        // labelTextColor はその文字の色
        icon = DefaultMarkerIcon(fillColor = "#2563eb", label = "SF", labelTextColor = Color.White)
        // マーカーが押されたら、押されたマーカー（marker）を selected に入れる
        onClick { marker -> selected = marker }
    }

    // 地図のマーカー以外の所が押されたら null にする → 吹き出しが閉じる
    onMapClick { selected = null }

    // selected が null でない間だけ、中の InfoBubble が地図に出る
    if (selected != null) {
        // 吹き出し
        InfoBubble {
            marker = selected  // どのマーカーに付けるか
            // 吹き出しの中身。{ } の中は Markdown。短ければ 1 行で書ける
            content { San Francisco - The Golden Gate City }
        }
    }
}
```

- マーカーを押すと吹き出しが開きます。
- 地図の他の所を押すと閉じます。

## コードの読み方

地図の下のコードが、この地図を書いた Markdown のコードブロックです。

- `var selected` は、どのマーカーの吹き出しを開いているかを覚えておく値です。値が変わると、地図が書き直されます。
- `onClick { marker -> selected = marker }` で押されたマーカーを入れ、`onMapClick { selected = null }` で空にします。
- `if (selected != null)` の中の `InfoBubble` は、`selected` が空でない間だけ地図に出ます。
