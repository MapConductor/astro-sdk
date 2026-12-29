---
title: KML
description: KML ファイルの地物（多角形・線・点）を、ファイルに書かれたスタイルのまま描きます。
category: extension
order: 3
---

`@mapconductor/astro-kml` を入れると、`KMLLayer` が使えます。書き方は `GeoJSONLayer` と同じです。
色や線の太さは KML ファイルの `<Style>` に書かれたものが使われます。押すと、押した地物の名前を読みます。

```sh
npm install @mapconductor/astro-kml
```

```mapconductor show-code
MapLibreMapView {
    cameraPosition = MapCameraPosition(position = (35.685, 139.76), zoom = 13)
    mapDesign = MapLibreDesign.OsmBrightJa

    var clickedAt = null
    var name = null

    KMLLayer {
        source = "./sample.kml"
        onClick { feature, position ->
            clickedAt = position
            name = feature.properties.name
        }
    }

    onMapClick { clickedAt = null }

    if (clickedAt != null) {
        if (name == "Imperial Palace Area") {
            InfoBubble {
                position = clickedAt
                content { **皇居** の周り（多角形） }
            }
        } else if (name == "Chuo Line (approx.)") {
            InfoBubble {
                position = clickedAt
                content { **中央線**（線） }
            }
        } else {
            InfoBubble {
                position = clickedAt
                content { 点の地物です。 }
            }
        }
    }
}
```
