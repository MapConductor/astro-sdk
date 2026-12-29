---
title: Map DSL
---

# Map DSL

松本城の天守は国宝です。マーカーを押すと説明が出ます。地図を押すと消えます。

```mapconductor
MapLibreMapView {
    id = "castle-map"
    cameraPosition = MapCameraPosition(position = (36.238, 137.969), zoom = 15)
    mapDesign = MapLibreDesign.OsmBrightJa

    var selectedMarker = null

    Marker {
        id = "castle"
        position = (36.238, 137.969)
        icon = DefaultMarkerIcon(label = "城")
        onClick { marker -> selectedMarker = marker }
    }

    Circle {
        center = (36.238, 137.969)
        radiusMeters = 300
        fillColor = "#3366ff33"
        strokeColor = Color.Blue
        strokeWidth = 2.dp
    }

    onMapClick { selectedMarker = null }

    if (selectedMarker != null) {
        InfoBubble {
            marker = selectedMarker
            content {
                ## 松本城

                天守は**国宝**に指定されています。<b>これは文字</b>

                ![カモ](./dsl-assets/duck.png)

                - 所在地：長野県松本市
                - [公式サイト](https://www.matsumoto-castle.jp/)
                - [危ないリンク](javascript:alert(1))
            }
        }
    }
}
```

## 動きのない地図

```mapconductor
MapLibreMapView2D {
    cameraPosition = MapCameraPosition(position = (35.681, 139.767), zoom = 12)

    RasterLayer {
        source = RasterLayerSource.UrlTemplate(
            template = "https://cyberjapandata.gsi.go.jp/xyz/pale/{z}/{x}/{y}.png",
            tileSize = 256,
            attributionRules = [
                AttributionRule(attribution = "出典：[国土地理院](https://maps.gsi.go.jp/development/ichiran.html)"),
            ],
        )
    }

    Marker {
        id = "tokyo"
        position = GeoPoint.fromLongLat(139.767, 35.681)
        animation = MarkerAnimation.Drop
    }

    Polyline {
        points = [(35.681, 139.767), (35.690, 139.700), (35.658, 139.701)]
        strokeColor = Color.Red
        strokeWidth = 4.dp
    }

    InfoBubble {
        marker = "tokyo"
        content { **東京駅** }
    }
}
```
