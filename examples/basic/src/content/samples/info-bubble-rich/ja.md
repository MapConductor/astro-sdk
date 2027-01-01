---
title: 吹き出しに Markdown を書く
description: 見出し・説明・評価（★）・リンク・画像を Markdown で書いた吹き出しです。
category: bubble
order: 2
---

吹き出しの `content { … }` の中は Markdown です。見出し、強調、リスト、リンク、画像が使えます。
画像の相対パスは、このドキュメントのある場所から解決され、ページの他の画像と同じように最適化されます。

```mapconductor show-code
// MapLibre の地図ビュー
MapLibreMapView {
    // 最初のカメラ: 中心の (緯度, 経度) と zoom（大きいほど拡大）
    cameraPosition = MapCameraPosition(position = (37.7950, -122.4700), zoom = 13)

    // 吹き出しを開いているマーカー。初期値にマーカーの id を書くと、
    // 最初から開いた状態で始まる
    var selected = "golden-gate-park"

    // ゴールデンゲートパークのマーカー
    Marker {
        id = "golden-gate-park"  // マーカーの名前
        position = (37.7694, -122.4862)  // 置く場所 (緯度, 経度)
        icon = DefaultMarkerIcon(fillColor = "#16a34a", label = "🌲")  // 緑のピン。label には絵文字も書ける
        // 押されたマーカーを selected に入れる
        onClick { marker -> selected = marker }
    }

    // 地図のほかの所を押したら閉じる
    onMapClick { selected = null }

    // selected が null でない間だけ吹き出しを出す
    if (selected != null) {
        // 吹き出し
        InfoBubble {
            marker = selected  // 選ばれたマーカーに付ける
            // ここから下の } までは Markdown（この中にはコメントを書けない）
            // ### は見出し、<img> は画像（相対パスはこの文書の場所から）、
            // **…** は太字、- は箇条書き、[文字](URL) はリンク
            content {
                ### Golden Gate Park

                <img src="./golden-gate-park.png" height="88" alt="Golden Gate Park">

                東西 5 km の都市公園。美術館や植物園があります。

                **評価** ★★★★☆ （4.6）

                - 開園: 1870 年
                - [公式サイト](https://goldengatepark.com/)
            }
        }
    }
}
```

## 書ける HTML

本文に HTML を書くこともできますが、GitHub の README で表示されるタグだけが通ります（`<br>`、`<kbd>`、`<details>` など）。
`style` や `onclick` などの属性、`<script>` は消えます。上の画像は `<img height="88">` で大きさを決めています。相対パスの `<img>` も、Markdown の画像と同じく最適化されます。
