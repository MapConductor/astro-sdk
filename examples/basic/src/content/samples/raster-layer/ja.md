---
title: ラスターレイヤー
description: 国土地理院の地図タイルを地図に重ね、帰属表示を付けます。
category: layer
order: 1
---

`RasterLayer` の `source` に、タイルの URL のひな形（`{z}/{x}/{y}`）を書きます。
`attributionRules` に書いた出典は、地図の右下の帰属表示に並びます。文字は 1 行の Markdown で、リンクが使えます。

```mapconductor show-code
// MapLibre の地図ビュー
MapLibreMapView {
    // 最初のカメラ: 中心の (緯度, 経度) と zoom（大きいほど拡大）
    // ここでは富士山のあたり
    cameraPosition = MapCameraPosition(position = (35.3606, 138.7274), zoom = 11)

    // ラスターレイヤー: 画像のタイルを地図の上に重ねる
    RasterLayer {
        // タイルの出どころ。UrlTemplate は URL のひな形で指定する形
        source = RasterLayerSource.UrlTemplate(
            // {z} はズーム、{x}・{y} はタイルの列と行。地図が表示に合わせて埋める
            // ここでは国土地理院の標準地図
            template = "https://cyberjapandata.gsi.go.jp/xyz/std/{z}/{x}/{y}.png",
            tileSize = 256,  // 配信されるタイル画像の一辺（px）
            maxZoom = 18,  // タイルがあるのはズーム 18 まで
            // 帰属表示（出典）。地図の右下に出る。文字は 1 行の Markdown で、
            // [文字](URL) はリンクになる
            attributionRules = [
                AttributionRule(attribution = "出典：[国土地理院](https://maps.gsi.go.jp/development/ichiran.html)"),
            ],
        )
        opacity = 0.8  // 不透明度。0 で透明、1 で不透明。0.8 で下の地図が少し透ける
    }
}
```

`opacity` で下の地図を透かせます。ここでは 0.8 にしています。
