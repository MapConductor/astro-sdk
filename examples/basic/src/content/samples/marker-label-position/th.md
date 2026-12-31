---
title: ตำแหน่งป้ายกำกับของหมุด
description: ใช้ labelPosition ของ DefaultMarkerIcon วางป้ายกำกับไว้ด้านบน ล่าง ซ้าย หรือขวาของหมุด
category: marker
order: 2
---

`labelPosition` ของ `DefaultMarkerIcon` กำหนดตำแหน่งของป้ายกำกับด้วยคำ 2 คำ `"แนวนอน แนวตั้ง"`
แนวนอนคือ `left` / `center` / `right` และแนวตั้งคือ `top` / `center` / `bottom`
ในตัวอย่างนี้เรียงไว้ครบทั้ง 9 แบบรอบมหาวิทยาลัยชินชู (มัตสึโมโตะ)

```mapconductor show-code
MapLibreMapView {
    cameraPosition = MapCameraPosition(position = (36.2526, 137.9828), zoom = 14)
    mapDesign = MapLibreDesign.OsmBrightJa

    Marker { position = (36.2566, 137.9758); icon = DefaultMarkerIcon(label = "left top", labelPosition = "left top") }
    Marker { position = (36.2566, 137.9828); icon = DefaultMarkerIcon(label = "center top", labelPosition = "center top") }
    Marker { position = (36.2566, 137.9898); icon = DefaultMarkerIcon(label = "right top", labelPosition = "right top") }
    Marker { position = (36.2526, 137.9758); icon = DefaultMarkerIcon(label = "left center", labelPosition = "left center") }
    Marker { position = (36.2526, 137.9828); icon = DefaultMarkerIcon(label = "ช", labelPosition = "center center") }
    Marker { position = (36.2526, 137.9898); icon = DefaultMarkerIcon(label = "right center", labelPosition = "right center") }
    Marker { position = (36.2486, 137.9758); icon = DefaultMarkerIcon(label = "left bottom", labelPosition = "left bottom") }
    Marker { position = (36.2486, 137.9828); icon = DefaultMarkerIcon(label = "center bottom", labelPosition = "center bottom") }
    Marker { position = (36.2486, 137.9898); icon = DefaultMarkerIcon(label = "right bottom", labelPosition = "right bottom") }
}
```

มีแค่ `"center center"` (ค่าเริ่มต้น) ที่ป้ายกำกับจะอยู่ในหมุด ข้อความที่อยู่ในหมุดควรมีประมาณ 1–2 ตัวอักษร
