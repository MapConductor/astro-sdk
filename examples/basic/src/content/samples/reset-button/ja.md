---
title: 地図を元に戻す
description: ResetButton で、操作して変わった地図を、文書に書いたとおりの状態に戻すボタンを置きます。
category: start
order: 3
---

文書の中の地図は、読む人が動かしたり押したりすると、書いたときの状態から変わっていきます。
`ResetButton` を置くと、地図の上に丸い矢印のボタンが出ます。押すと地図が文書に書いたとおりの状態に戻ります。

戻るものは次のとおりです。

- カメラ（`cameraPosition` に書いた位置・ズーム・向き・傾き）
- 地図のデザイン（`mapDesign`）
- すべての `var`（宣言した値に戻るので、`if` で出し入れしている吹き出しなども元どおりになります）
- 要素のプロパティ（ドラッグして動かしたマーカーも、書いた位置に戻ります）

下の地図で、マーカーをドラッグしたり、押して吹き出しを開いたり、地図を動かしたりしてから、右上のボタンを押してみてください。

```mapconductor show-code
// MapLibre の地図ビュー
MapLibreMapView {
    // 最初のカメラ: 中心の (緯度, 経度) と zoom（大きいほど拡大）
    // リセットすると、このカメラに戻る
    cameraPosition = MapCameraPosition(position = (35.6812, 139.7671), zoom = 15)
    // 地図のデザイン。リセットでこれに戻る
    mapDesign = MapLibreDesign.OsmBrightJa

    // 選ばれているマーカーを覚えておく値。最初は null（なし）
    // リセットすると、すべての var がここに書いた値に戻る
    var selected = null

    // 地図を文書に書いたとおりに戻す、丸い矢印のボタン
    // position は置く場所（"横 縦" の 2 語）、label は説明と読み上げの名前
    // ; で区切ると、1 行に複数のプロパティを書ける
    ResetButton { position = "right top"; label = "地図を元に戻す" }

    // 東京駅のマーカー
    Marker {
        id = "station"  // マーカーの名前
        position = (35.6812, 139.7671)  // 置く場所 (緯度, 経度)。リセットでここに戻る
        draggable = true  // true にすると、指やマウスで引きずって動かせる
        icon = DefaultMarkerIcon(label = "駅")  // 標準のピンに「駅」の文字
        // 押されたマーカーを selected に入れる
        onClick { marker -> selected = marker }
    }

    // 地図のほかの所を押したら、選択を外す
    onMapClick { selected = null }

    // selected が null でない間だけ吹き出しを出す
    if (selected != null) {
        // 吹き出し
        InfoBubble {
            marker = selected  // 選ばれたマーカーに付ける
            // 吹き出しの中身（Markdown。— の後も本文）
            content { **東京駅** — ドラッグしても、ボタンで元の場所に戻ります。 }
        }
    }
}
```

## ボタンの場所

`position` は `"横 縦"` の 2 語で書きます。横は `left` / `center` / `right`、縦は `top` / `center` / `bottom` です（既定は `"right top"`）。
地図のプロバイダによっては、ズームなどのボタンが隅に最初から出ています（ArcGIS は左上）。それと重ならない場所を選んでください。
下の段（`bottom`）は、帰属表示の行の上に置かれます。

`label` は、ボタンにマウスを載せたときの説明と、読み上げソフトが読む名前です（既定は英語の `"Reset the map"`）。

## ページのスクリプトから

ボタンは地図ビューの `reset()` を呼び、そのあと地図ビューに `mc-reset` イベントを送ります。
`<script>` で地図に足したものは、このイベントを受けて自分で元に戻せます。

```js
// 地図ビューの要素（id が my-map）に、リセットの知らせ（mc-reset）を受ける処理を付ける
// ボタンが押されて地図が戻ったあとに呼ばれる
document.getElementById('my-map').addEventListener('mc-reset', () => {
  // スクリプトが変えたものを元に戻す
});
```
