---
title: Google Maps の地図
description: 地図のプロバイダを Google Maps に替えます。地図ビューの名前とデザインを替えるだけで、中身の書き方は同じです。
category: provider
order: 2
---

`@mapconductor/astro-for-googlemaps` を入れると、`GoogleMapView` が使えます。マーカーや吹き出しなど、地図の中の書き方は MapLibre と同じです。

```sh
npm install @mapconductor/astro-for-googlemaps
```

Google Maps の地図には API キーが要ります。キーは Markdown に書かず、サイトの `.env` に `PUBLIC_GOOGLE_MAPS_API_KEY` として置きます。ビルドがそこから読みます。
キーはブラウザに届くので、使えるサイトを自分のドメインに絞っておきます。

```sh
# .env（リポジトリには入れない）
PUBLIC_GOOGLE_MAPS_API_KEY=…
```

```mapconductor show-code
// Google Maps の地図ビュー。{ } の中に書いたものがこの地図に載る
// ほかのプロバイダとの違いは、この名前と mapDesign だけ
GoogleMapView {
    // 最初のカメラ: 中心の (緯度, 経度) と zoom（大きいほど拡大）
    cameraPosition = MapCameraPosition(position = (35.6812, 139.7671), zoom = 14)
    // 地図のデザイン。GoogleMapDesign から選ぶ（Normal は標準の道路地図）
    mapDesign = GoogleMapDesign.Normal

    // var は地図が覚えておく値。ここでは選ばれているマーカー
    // null は「何も選んでいない」。値が変わると地図が書き直される
    var selected = null

    // マーカー（地図の上のピン）を 1 つ置く
    Marker {
        id = "tokyo-station"  // マーカーの名前。ほかの所から名指しするときに使う
        position = (35.6812, 139.7671)  // 置く場所 (緯度, 経度)
        // 標準のピン。fillColor は "#RRGGBB" の塗り色、label はピンの中の文字
        icon = DefaultMarkerIcon(fillColor = "#e60012", label = "駅")
        // マーカーが押されたとき。押されたマーカーが marker に届くので、
        // それを selected に入れて「選ばれた」状態にする
        onClick { marker -> selected = marker }
    }

    // 地図のマーカー以外の所が押されたら、選択を外す
    onMapClick { selected = null }

    // selected が null でない間だけ、中の吹き出しが地図に出る
    if (selected != null) {
        // 吹き出し
        InfoBubble {
            marker = selected  // どのマーカーに付けるか
            // 吹き出しの中身。{ } の中は Markdown（**…** は太字）
            content { **東京駅** }
        }
    }
}
```

`GoogleMapView2D` も使えます。
