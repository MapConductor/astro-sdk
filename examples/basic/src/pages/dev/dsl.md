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

                天守は**国宝**に指定されています。<b>HTML の太字</b><br><kbd>Esc</kbd> で閉じる（は嘘）。
                <ruby>松本<rt>まつもと</rt></ruby>城 <span style="color:red" onclick="alert(1)">赤くならない</span>
                <script>alert(1)</script><a href="javascript:alert(1)">危ないタグのリンク</a></div></mc-info-bubble>

                <img src="./dsl-assets/duck.png" width="32" alt="小さいカモ" onerror="alert(1)">

                <details>
                <summary>もっと見る</summary>

                **1594 年**ごろの築城とされます。

                </details>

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
