---
title: KML
description: 京都・東山の散策マップ。KML ファイルのフォルダ・スタイル・属性データをそのまま使って描きます。
category: extension
order: 3
---

`@mapconductor/astro-kml` を入れると、`KMLLayer` が使えます。書き方は `GeoJSONLayer` と同じです。

```sh
npm install @mapconductor/astro-kml
```

この地図の KML（`higashiyama.kml`）には、京都・東山の寺社・散策路・公園・見どころが入っています（位置と形はおおよそです）。
色や線の太さは、KML に書かれたスタイルがそのまま使われます。

- `<Folder>` で「寺社」「散策路」「公園」「見どころ」に分けています。
- `<Style>` と `<StyleMap>` で、境内・散策路・見どころを種類ごとに塗り分けています。
- 清水寺の境内は、離れた 2 つの区画を 1 つの地物（`<MultiGeometry>`）にしています。どちらを押しても清水寺です。
- 円山公園は池の部分を穴（`<innerBoundaryIs>`）にしています。池を押しても公園にはなりません。
- どの地物にも `<ExtendedData>` で種別（`kind`）と説明（`note`）を持たせています。
- KML には名前や説明を言語ごとに持つ仕組みがありません。そこで英語は `<ExtendedData>` の別の項目（`name_en` / `kind_en` / `note_en`）に入れています。
  形は 1 つのファイルのまま、英語のページでは `{{ place.name_en }}` のように読みます。

地物を押すと、その地物の名前と属性を吹き出しに出します。
押した地物の `feature.properties`（KML の `<name>` と `<ExtendedData>`）を `var` に入れ、吹き出しの中で `{{ place.name }}` のように読んでいます。
地物ごとに吹き出しを書き分ける必要はありません。

```mapconductor show-code
// MapLibre の地図ビュー
MapLibreMapView {
    // 最初のカメラ: 中心の (緯度, 経度) と zoom（大きいほど拡大）
    // ここでは京都・東山
    cameraPosition = MapCameraPosition(position = (34.9990, 135.7820), zoom = 15)
    // 地名が日本語の明るい地図
    mapDesign = MapLibreDesign.OsmBrightJa

    // 押した場所。最初は null（まだ押されていない）
    var clickedAt = null
    // 押された地物の属性（KML の <name> と <ExtendedData>）
    var place = null

    // 押すと、地図を書いたとおりの状態に戻すボタン
    ResetButton {}

    // KML のファイルを読み込んで描くレイヤー（astro-kml）
    // 色や線の太さは、KML に書かれたスタイルがそのまま使われる
    KMLLayer {
        source = "./higashiyama.kml"  // KML ファイル。相対パスはこの文書の場所から
        // 地物が押されたとき。feature は押された地物、position は押した場所
        onClick { feature, position ->
            clickedAt = position
            place = feature.properties  // 属性だけを覚えておく
        }
    }

    // どの地物にも当たらなかったときだけ呼ばれる。吹き出しを消す
    onMapClick { clickedAt = null }

    // 押されていたら吹き出しを出す
    if (clickedAt != null) {
        // 吹き出し。押した場所に付ける
        InfoBubble {
            position = clickedAt  // 押した場所に出す
            // 中身は Markdown。{{ place.name }} の所に、押した地物の名前が入る
            // kind は種別、note は説明（どれも KML の <ExtendedData> の項目）
            content {
                **{{ place.name }}**（{{ place.kind }}）

                {{ place.note }}
            }
        }
    }
}
```
