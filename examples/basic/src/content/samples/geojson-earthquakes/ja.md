---
title: 世界の地震（地物を押す）
description: 直近 30 日に起きたマグニチュード 4.5 以上の地震。点を押すと、その地震の規模・場所・日時を吹き出しに出します。
category: extension
order: 2
---

米国地質調査所（USGS）が公開している地震の GeoJSON を、地図に赤い点で描きます。
点の多くが、太平洋を囲むプレートの境目に沿って並んでいるのが分かります。

点を押すと、その地震のデータが `onClick` に届きます。`feature` が押された地震（GeoJSON の 1 件）、`position` が押した場所です。
ここでは押された地震を `var quake` に入れ、吹き出しの本文で `{{ quake.properties.mag }}` のように中身を表示しています。

```mapconductor show-code
// MapLibre の平面（2D）の地図ビュー。世界全体を 1 枚の地図で見せる
MapLibreMapView2D {
    // 最初のカメラ: 中心の (緯度, 経度) と zoom
    // zoom = 1.3 で太平洋を中心に世界がほぼ入る。端数も書ける
    cameraPosition = MapCameraPosition(position = (15.0, 160.0), zoom = 1.3)
    // 地名が日本語の落ち着いた地図
    mapDesign = MapLibreDesign.MapTilerBasicJa

    // 押された地震（GeoJSON の地物 1 件）。最初は null
    var quake = null
    // 押した場所。吹き出しを出す位置に使う
    var clickedAt = null

    // GeoJSON のファイルを読み込んで描くレイヤー（astro-geojson）
    GeoJSONLayer {
        source = "./earthquakes.geojson"  // 地震の GeoJSON。相対パスはこの文書の場所から
        fillColor = "#dc2626cc"  // 点の塗り（"#RRGGBBAA"。cc はやや不透明）
        strokeColor = Color.White  // 点の縁の色
        strokeWidth = 1  // 縁の太さ（画面上の px）
        pointRadius = 4  // 点の半径（画面上の px）
        // 点が押されたとき。引数は 2 つ
        // feature は押された地震（GeoJSON の 1 件）、position は押した場所
        onClick { feature, position ->
            quake = feature
            clickedAt = position
        }
    }

    // どの点にも当たらなかったときだけ呼ばれる。吹き出しを消す
    onMapClick { clickedAt = null }

    // 押されていたら吹き出しを出す
    if (clickedAt != null) {
        // 吹き出し。マーカーでなく場所に付ける
        InfoBubble {
            position = clickedAt  // 押した場所に出す
            // 中身は Markdown。{{ … }} の所に var の値が入る
            // quake.properties.mag は、GeoJSON の properties の mag（規模）
            // <br> は改行
            content {
                **マグニチュード {{ quake.properties.mag }}**

                {{ quake.properties.place }}<br>
                {{ quake.properties.date }}・深さ {{ quake.properties.depth }} km
            }
        }
    }
}
```

## 吹き出しに値を出す

吹き出しの本文に `{{ 変数 }}` と書くと、その変数の値がそこに入ります。`.` でたどって、GeoJSON の属性（`properties`）も読めます。
値が変わると、吹き出しの文字も変わります。計算や関数は書けません。値をそのまま表示するだけです。

- 点を押すと、その地震の吹き出しが出ます。
- 別の点を押すと、吹き出しがそちらに移り、中身もその地震に変わります。
- 点の無い所を押すと消えます（どの点にも当たらなかったときだけ `onMapClick` が呼ばれます）。

データ：[USGS Earthquake Hazards Program](https://earthquake.usgs.gov/earthquakes/feed/v1.0/geojson.php)（2026-12-30 時点の直近 30 日、M4.5 以上）。パブリックドメイン。
