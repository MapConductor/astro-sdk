---
title: マーカーのクラスタリング
description: 全国の郵便局 24,526 か所を CSV ファイルから読み込みます。近いマーカーをまとめて数で表し、ズームすると分かれます。
category: extension
order: 6
---

`@mapconductor/astro-marker-clustering` を入れると、`MarkerClusterGroup` が使えます。
中のマーカーが、画面の上で近いものどうしまとめられます。まとまりを押すとズームします。

ここでは全国の郵便局 24,526 か所を、隣に置いた CSV ファイル（`post-offices.csv`）から読み込んでいます。
これだけの数を `Marker { … }` で 1 つずつ書くのは現実的ではないので、`Markers { source = … }` でファイルを名指しします。
郵便局を押すと、その行の名前と住所が吹き出しに出ます。

まとまりのアイコンは `clusterIcons` で決められます。`ClusterIcon(minCount, icon)` を並べると、
マーカーの数が `minCount` 以上で一番大きいものの `icon` が使われ、数がラベルとして重なります。
ここでは 3 件・10 件・50 件を区切りに画像を変えています。

```sh
npm install @mapconductor/astro-marker-clustering
```

```mapconductor show-code
// MapLibre の地図ビュー
MapLibreMapView {
    // 最初のカメラ: 中心の (緯度, 経度) と zoom（大きいほど拡大）
    cameraPosition = MapCameraPosition(position = (35.681, 139.767), zoom = 11)
    // 地名が日本語の明るい地図
    mapDesign = MapLibreDesign.OsmBrightJa

    // 押された郵便局のマーカー。最初は null（なし）
    var selected = null

    // クラスタリング: 中のマーカーのうち、画面の上で近いものを 1 つにまとめる
    // まとまりには件数が出る。押すとズームして分かれる
    MarkerClusterGroup {
        clusterRadiusPx = 60  // 画面上でこの距離（px）以内のマーカーをまとめる
        // まとまりのアイコン。件数が minCount 以上で一番大きいものが使われ、
        // 件数がラベルとして重なる（3 件未満は SDK の既定のアイコン）
        // anchor = Offset(0.5, 0.5) は画像の中心を位置に合わせる指定
        clusterIcons = [
            // 3〜9 件: 小さい画像（36dp）
            ClusterIcon(minCount = 3, icon = ImageIcon("./cluster-s.png", iconSize = 36.dp, anchor = Offset(0.5, 0.5), labelTextColor = Color.White)),
            // 10〜49 件: 中くらい（44dp）
            ClusterIcon(minCount = 10, icon = ImageIcon("./cluster-m.png", iconSize = 44.dp, anchor = Offset(0.5, 0.5), labelTextColor = Color.White)),
            // 50 件以上: 大きい画像（52dp）
            ClusterIcon(minCount = 50, icon = ImageIcon("./cluster-l.png", iconSize = 52.dp, anchor = Offset(0.5, 0.5), labelTextColor = Color.White)),
        ]
        // ファイルからマーカーをまとめて読み込む（1 行が 1 つのマーカー）
        Markers {
            // この文書の隣の CSV。latitude・longitude の列が位置になり、
            // ほかの列（name・address など）はマーカーの extra に入る
            source = "./post-offices.csv"
            // 読み込んだどのマーカーにも付く。押されたものを selected に入れる
            onClick { marker -> selected = marker }
        }
    }

    // 地図のほかの所を押したら閉じる
    onMapClick { selected = null }

    // selected が null でない間だけ吹き出しを出す
    if (selected != null) {
        // 吹き出し
        InfoBubble {
            marker = selected  // 押された郵便局に付ける
            // 中身は Markdown。{{ … }} の所に var の値が入る
            // selected.extra.name は、CSV の name の列の値
            content {
                **{{ selected.extra.name }}**

                {{ selected.extra.address }}
            }
        }
    }
}
```

## ファイルから読み込む

`Markers` は Android の `Markers(states)` にあたります。`source` に書いたファイルの 1 件ごとに、マーカーが 1 つできます。
`icon` などのプロパティと `onClick` は、読み込んだマーカー全部に付きます。

| ファイル | 位置 | `extra` に入るもの |
| --- | --- | --- |
| GeoJSON（`.geojson`） | 点（`Point`・`MultiPoint`）の座標 | `properties` |
| CSV（`.csv`） | `latitude`・`longitude` の列（`lat`・`lng` / `lon` でも可） | ほかの列（1 行目が列の名前） |
| JSON（`.json`） | オブジェクトの配列。CSV と同じ名前の項目 | ほかの項目 |

`id` という項目（GeoJSON は地物の `id`）があれば、それがマーカーの id になります。
位置の無い行は読み飛ばします。

読み込んだ値は、マーカーの `extra` に入ります。押されたマーカーを `var` に入れると、吹き出しで `{{ selected.extra.name }}` のように読めます。
手で書く `Marker` にも、同じように `extra { … }` で値を持たせられます。

```kotlin
Marker {
    position = (35.680562, 139.769381)
    extra {
        name = "八重洲地下街郵便局"
        address = "八重洲2-1"
    }
    onClick { marker -> selected = marker }
}
```

データ：日本郵政の郵便局の所在地。
