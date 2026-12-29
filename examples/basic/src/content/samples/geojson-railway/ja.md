---
title: GeoJSON の地物を押す
description: 東京の JR 東日本と東京メトロの線路。線を押すと、押した場所に会社の名前を出します。
category: extension
order: 2
---

国土数値情報（鉄道）から、東京の中心部にある JR 東日本と東京メトロの線路を取り出した GeoJSON を、会社ごとに 2 枚のレイヤーで描きます。
`GeoJSONLayer` の `onClick` は、Android の `GeoJSONLayerState.onClick` と同じく、押された地物（`feature`）と押した場所（`position`）を渡します。
地物の属性は `feature.properties.line` のように読めます。

```mapconductor show-code
MapLibreMapView {
    cameraPosition = MapCameraPosition(position = (35.6850, 139.7550), zoom = 12)
    mapDesign = MapLibreDesign.MapTilerBasicJa

    var clickedAt = null
    var company = null

    GeoJSONLayer {
        id = "jr-east"
        source = "./jr-east.geojson"
        strokeColor = "#008000"
        strokeWidth = 4
        onClick { feature, position ->
            clickedAt = position
            company = feature.properties.company
        }
    }

    GeoJSONLayer {
        id = "tokyo-metro"
        source = "./tokyo-metro.geojson"
        strokeColor = "#149dd3"
        strokeWidth = 3
        onClick { feature, position ->
            clickedAt = position
            company = feature.properties.company
        }
    }

    onMapClick { clickedAt = null }

    if (clickedAt != null) {
        if (company == "東日本旅客鉄道") {
            InfoBubble {
                position = clickedAt
                content { **JR 東日本** の線路です。 }
            }
        } else if (company == "東京地下鉄") {
            InfoBubble {
                position = clickedAt
                content { **東京メトロ** の線路です。 }
            }
        }
    }
}
```

線の上を押したときだけ吹き出しが出ます。何もない所を押すと消えます（線に当たらなかったときだけ `onMapClick` が呼ばれます）。

出典：国土交通省 国土数値情報（鉄道データ）を加工して作成。
