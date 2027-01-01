---
title: スクリプトから var を書く
description: 地図の var をページのスクリプトから書き換えて、バスを走らせます。バスを押すと止まります。
category: script
order: 2
---

ブロックの `var` は、ページのスクリプトから `getMapScript("地図の id").vars` で読み書きできます（地図が動き出す前に走るスクリプトでは `await whenMapScript("地図の id")`）。
書くとブロックが評価し直され、地図が書き直されます。時刻や外のデータで地図を動かしたいときに使います。

ここではスクリプトが 0.2 秒ごとに `busAt` を書き、バスを一周させます。バスを押すと `running` が切り替わり、止まります。

```mapconductor show-code
// MapLibre の地図ビュー
MapLibreMapView {
    // 地図ビューの名前。ページのスクリプトは whenMapScript("bus-map") で
    // この地図を名指しし、下の var を読み書きする
    id = "bus-map"
    // 最初のカメラ: 中心の (緯度, 経度) と zoom（大きいほど拡大）
    cameraPosition = MapCameraPosition(position = (35.6735, 139.7713), zoom = 14)
    // 地名が日本語の明るい地図
    mapDesign = MapLibreDesign.OsmBrightJa

    // バスのいる場所 (緯度, 経度)。スクリプトが 0.2 秒ごとに書き換える
    // 書き換えるたびに地図が書き直され、バスが動く
    var busAt = (35.6812, 139.7671)
    // 走っているかどうか。スクリプトは true の間だけ busAt を進める
    var running = true

    // バスの走る道。最後の点を始めの点と同じにして一周させる
    Polyline {
        points = [(35.6812, 139.7671), (35.6717, 139.7650), (35.6654, 139.7707), (35.6702, 139.7796), (35.6812, 139.7671)]
        strokeColor = "#f59e0b"  // 線の色（"#RRGGBB"）
        strokeWidth = 4.dp  // 線の太さ（dp = 画面上の長さ）
    }

    // バスのマーカー
    Marker {
        id = "bus"  // マーカーの名前
        position = busAt  // 位置を var に結び付ける → busAt が変わると動く
        icon = DefaultMarkerIcon(fillColor = "#f59e0b", label = "🚌")  // ピンの中にバスの絵文字
        // 押されたら、走る・止まるを切り替える
        onClick {
            if (running) { running = false } else { running = true }
        }
    }
}
```

スクリプト（`script.ts`）の中心はこの 3 行です。

```ts
// bus-map の地図が動き出すのを待ち、その var の入れ物（vars）を受け取る
const { vars } = await whenMapScript('bus-map');
// 200 ミリ秒（0.2 秒）ごとに繰り返す
setInterval(() => {
  // 走っている間だけ、時刻からバスの位置を求めて busAt に書く
  // 書くと DSL のブロックが評価し直され、マーカーが動く
  if (vars.running) vars.busAt = positionAt(performance.now());
}, 200);
```

`positionAt` は、時刻から停留所の間の位置を求めます（計算はスクリプトの役目です。DSL には計算を入れていません）。
