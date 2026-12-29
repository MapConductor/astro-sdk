---
title: Map DSL — GeoJSON
---

# GeoJSON

サンプルの「GeoJSON 基本」を ```` ```mapconductor ```` で書いたものです。ポリゴン（穴が 2 つ）は
このドキュメントの隣の `dsl-assets/dubai.geojson` にあります。ポリゴンを押すとその場所に説明が出て、
地図の他の所を押すと消えます。マーカーを押すと塗りの濃さが切り替わります。

```mapconductor
MapLibreMapView {
    id = "geojson-map"
    cameraPosition = MapCameraPosition(position = (25.255377, 55.3089185), zoom = 13)

    var layerOpacity = 1.0
    var clickedAt = null
    var clickedName = null

    GeoJSONLayer {
        id = "dubai"
        source = "./dsl-assets/dubai.geojson"
        fillColor = "#3bb2d07f"
        strokeColor = "#1d7082"
        strokeWidth = 2
        opacity = layerOpacity
        onClick { feature, position ->
            clickedAt = position
            clickedName = feature.properties.name
        }
    }

    onMapClick { clickedAt = null }

    if (clickedAt != null) {
        InfoBubble {
            position = clickedAt
            content {
                **GeoJSON のポリゴン**

                穴が 2 つあります。穴の中を押しても反応しません。
            }
        }
        if (clickedName == "Al Hamriya / Al Mankhool") {
            Circle {
                center = clickedAt
                radiusMeters = 60
                fillColor = Color.Red
                strokeWidth = 0.dp
            }
        }
    }

    Marker {
        id = "toggle"
        position = (25.2645, 55.3121)
        icon = DefaultMarkerIcon(label = "濃")
        onClick {
            if (layerOpacity == 1.0) {
                layerOpacity = 0.3
            } else {
                layerOpacity = 1.0
            }
        }
    }
}
```
