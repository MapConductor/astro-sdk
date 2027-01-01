---
title: はじめての地図
description: Markdown のコードブロックに地図を書く。地図・マーカー・吹き出しの順に 4 段で作ります。
category: start
order: 1
---

MapConductor for Astro では、Markdown の中に ```` ```mapconductor ```` のコードブロックを書くと、そこが地図になります。
各段の地図の下に、その地図を書いたコードブロックを載せています。
JavaScript を書く必要はありません。要素やプロパティの名前は MapConductor のほかの版（Android・iOS・React）と同じなので、覚えた書き方はそのまま使えます。

## 0. 準備

Astro のプロジェクトに、MapConductor の本体（`@mapconductor/astro-sdk`）と地図のプロバイダ（MapLibre なら
`@mapconductor/astro-for-maplibre`）を入れます。地図のライブラリ（`maplibre-gl`）はプロバイダと一緒に入ります。

```sh
npm install @mapconductor/astro-sdk @mapconductor/astro-for-maplibre
```

`astro.config.mjs` に integration を 1 行足します。これで ```` ```mapconductor ```` のコードブロックが地図になります。
入れたプロバイダや拡張パッケージは自動で見つかるので、ほかに書き足すものはありません。

```js
import { defineConfig } from 'astro/config';
// MapConductor の integration（mapconductor のコードブロックを地図にする仕組み）
import mapconductor from '@mapconductor/astro-sdk/integration';

export default defineConfig({
  // ここに 1 行足すだけ。入れたプロバイダや拡張は自動で見つかる
  integrations: [mapconductor()],
});
```

GeoJSON やクラスタリングなどの拡張は、使うときに `@mapconductor/astro-geojson` のように足します（各サンプルのページに書いてあります）。

## 1. 地図を置く

地図ビューの名前（`MapLibreMapView`）を書き、最初のカメラ位置とデザインを決めます。座標は `(緯度, 経度)` です。

```mapconductor show-code
// 地図ビュー。名前でプロバイダ（地図の描画ライブラリ）が決まる
// ここでは MapLibre。{ } の中に、この地図の設定と載せるものを書く
MapLibreMapView {
    // 最初に表示する場所と拡大率（カメラの初期位置）
    // position は地図の中心 (緯度, 経度)。北緯・東経が正、南緯・西経は負
    // zoom は 0 で世界全体、1 増えるごとに 2 倍に拡大
    // ここでは東京駅を中心に、街の様子が分かる 14
    cameraPosition = MapCameraPosition(position = (35.6812, 139.7671), zoom = 14)
    // 地図のデザイン（見た目）。OsmBrightJa は地名が日本語の明るい地図
    mapDesign = MapLibreDesign.OsmBrightJa
}
```

## 2. マーカーを置く

地図のブロックの中に `Marker` を書きます。`icon` でピンの色や文字を変えられます。

```mapconductor show-code
// MapLibre の地図ビュー
MapLibreMapView {
    // 最初のカメラ: 中心の (緯度, 経度) と zoom（大きいほど拡大）
    cameraPosition = MapCameraPosition(position = (35.6812, 139.7671), zoom = 14)
    // 地図のデザイン（地名が日本語の明るい地図）
    mapDesign = MapLibreDesign.OsmBrightJa

    // 地図ビューの中にマーカー（ピン）を置く
    Marker {
        id = "tokyo-station"  // マーカーの名前（ほかの所から名指しするときに使う）
        position = (35.6812, 139.7671)  // 置く場所 (緯度, 経度)
        // ピンの見た目。DefaultMarkerIcon は標準のピン
        // fillColor は塗り色（"#RRGGBB" の 16 進）、label はピンの中の文字
        icon = DefaultMarkerIcon(fillColor = "#e60012", label = "駅")
    }
}
```

## 3. 押したら吹き出しを出す

`var` は、その地図が覚えておく値です（ここでは、どのマーカーが選ばれているか）。
マーカーの `onClick` で `var` を変えると、地図が書き直されて吹き出しが出ます。地図の他の所を押すと消えます。
吹き出しの中身は Markdown で書きます。

```mapconductor show-code
// MapLibre の地図ビュー
MapLibreMapView {
    // 最初のカメラ: 中心の (緯度, 経度) と zoom（大きいほど拡大）
    cameraPosition = MapCameraPosition(position = (35.6812, 139.7671), zoom = 14)
    // 地図のデザイン（地名が日本語の明るい地図）
    mapDesign = MapLibreDesign.OsmBrightJa

    // var は地図が覚えておく値（変数）。ここでは選ばれているマーカー
    // 最初は null（何も選んでいない）。値が変わると地図が書き直される
    var selected = null

    // 東京駅のマーカー
    Marker {
        id = "tokyo-station"  // マーカーの名前
        position = (35.6812, 139.7671)  // 置く場所 (緯度, 経度)
        // 赤い標準のピンに「駅」の文字
        icon = DefaultMarkerIcon(fillColor = "#e60012", label = "駅")
        // マーカーが押されたときの処理
        // 押されたマーカーが marker に届くので、それを selected に入れる
        onClick { marker -> selected = marker }
    }

    // 地図のマーカー以外の所が押されたときの処理
    // selected を null に戻す → 下の if が成り立たなくなり、吹き出しが消える
    onMapClick { selected = null }

    // if の中の要素は、条件が成り立つ間だけ地図に出る
    // != は「等しくない」。selected が null でなければ吹き出しを出す
    if (selected != null) {
        // 吹き出し（マーカーや場所に付けて文章を出す枠）
        InfoBubble {
            marker = selected  // どのマーカーに付けるか
            // 吹き出しの中身。{ } の中は Markdown で書く（**…** は太字）
            // この中はそのまま表示されるので、コメントは書けない
            content {
                **東京駅**

                1914 年に開業した赤レンガの駅舎です。
            }
        }
    }
}
```

## 4. 図形を重ねる

円（`Circle`）や線（`Polyline`）も同じように書けます。長さは `2.dp` のように単位を付けます。

```mapconductor show-code
// MapLibre の地図ビュー
MapLibreMapView {
    // 最初のカメラ: 中心の (緯度, 経度) と zoom（大きいほど拡大）
    cameraPosition = MapCameraPosition(position = (35.6812, 139.7671), zoom = 14)
    // 地図のデザイン（地名が日本語の明るい地図）
    mapDesign = MapLibreDesign.OsmBrightJa

    // 円。中心と半径で決める
    Circle {
        center = (35.6812, 139.7671)  // 中心 (緯度, 経度)
        radiusMeters = 500  // 半径（m）。地面の上の実際の長さ
        // 塗りの色。"#RRGGBBAA" の最後の 2 桁は不透明度
        // （00 で透明、ff で不透明。22 はかなり薄い）
        fillColor = "#e6001222"
        strokeColor = "#e60012"  // 縁の線の色
        strokeWidth = 2.dp  // 縁の線の太さ。dp は画面上の長さの単位
    }

    // 折れ線。points の点を順につなぐ
    Polyline {
        // [ ] は点の並び。各点は (緯度, 経度)。東京駅から南へ 3 点
        points = [(35.6812, 139.7671), (35.6717, 139.7650), (35.6654, 139.7707)]
        strokeColor = Color.Blue  // 線の色。Color.Blue のような名前の色も使える
        strokeWidth = 4.dp  // 線の太さ（dp）
    }

    // マーカーも同じ地図に置ける。id を省くと自動で付く
    Marker {
        position = (35.6812, 139.7671)  // 置く場所 (緯度, 経度)
        icon = DefaultMarkerIcon(fillColor = "#e60012", label = "駅")  // 赤い標準のピン
    }
}
```

書き方の全体は、左の各サンプルと [MAP_DSL.md](https://github.com/MapConductor/astro-sdk/blob/main/MAP_DSL.md) にあります。
