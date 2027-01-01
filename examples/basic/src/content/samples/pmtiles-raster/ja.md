---
title: PMTiles の画像タイル
description: 1 つのファイルにまとめたタイル（PMTiles）を、サーバーから直接読んで表示します。
category: extension
order: 4
---

`@mapconductor/astro-pmtiles` を入れると、`PMTilesRasterLayer` が使えます。
`url` には PMTiles のファイル（`http(s)://` の URL か、このドキュメントからの相対パス）を書きます。
タイルサーバーを用意しなくても、ファイルを置くだけで地図に重ねられます。

```sh
npm install @mapconductor/astro-pmtiles
```

```mapconductor show-code
// MapLibre の地図ビュー
MapLibreMapView {
    // 最初のカメラ: 中心の (緯度, 経度) と zoom（大きいほど拡大）
    // ここではホイットニー山
    cameraPosition = MapCameraPosition(position = (36.5785, -118.2923), zoom = 13)

    // PMTiles（タイルを 1 つにまとめたファイル）の画像タイルを重ねる
    // （astro-pmtiles）。ファイルの要る部分だけを読む
    PMTilesRasterLayer {
        // PMTiles のファイル。https:// の URL か、この文書からの相対パス
        url = "https://pmtiles.io/usgs-mt-whitney-8-15-webp-512.pmtiles"
        // 帰属表示（出典）。地図の右下に出る。1 行の Markdown
        attribution = "[USGS](https://www.usgs.gov/)"
    }
}
```

ホイットニー山（カリフォルニア州）の USGS の地形図です。
