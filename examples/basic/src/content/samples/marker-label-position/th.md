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
// มุมมองแผนที่ของ MapLibre
MapLibreMapView {
    // กล้องเริ่มต้น: จุดกึ่งกลาง (ละติจูด, ลองจิจูด) และ zoom (ยิ่งมากยิ่งขยาย)
    cameraPosition = MapCameraPosition(position = (36.2526, 137.9828), zoom = 14)
    // แผนที่โทนสว่างที่ชื่อสถานที่เป็นภาษาญี่ปุ่น
    mapDesign = MapLibreDesign.OsmBrightJa

    // เรียงหมุดเป็น 3 แถว × 3 คอลัมน์ คั่นด้วย ; จะเขียนใน 1 บรรทัดได้
    // labelPosition คือตำแหน่งที่วางป้ายกำกับ เป็น 2 คำ "แนวนอน แนวตั้ง"
    // (แนวนอน: left / center / right แนวตั้ง: top / center / bottom)
    // แถวบน: วางป้ายกำกับไว้เหนือหมุด (top)
    Marker { position = (36.2566, 137.9758); icon = DefaultMarkerIcon(label = "left top", labelPosition = "left top") }
    Marker { position = (36.2566, 137.9828); icon = DefaultMarkerIcon(label = "center top", labelPosition = "center top") }
    Marker { position = (36.2566, 137.9898); icon = DefaultMarkerIcon(label = "right top", labelPosition = "right top") }
    // แถวกลาง: แนวตั้งเป็น center
    // เฉพาะ "center center" (ค่าเริ่มต้น) ป้ายกำกับจะอยู่ในหมุด
    Marker { position = (36.2526, 137.9758); icon = DefaultMarkerIcon(label = "left center", labelPosition = "left center") }
    Marker { position = (36.2526, 137.9828); icon = DefaultMarkerIcon(label = "ช", labelPosition = "center center") }
    Marker { position = (36.2526, 137.9898); icon = DefaultMarkerIcon(label = "right center", labelPosition = "right center") }
    // แถวล่าง: วางป้ายกำกับไว้ใต้หมุด (bottom)
    Marker { position = (36.2486, 137.9758); icon = DefaultMarkerIcon(label = "left bottom", labelPosition = "left bottom") }
    Marker { position = (36.2486, 137.9828); icon = DefaultMarkerIcon(label = "center bottom", labelPosition = "center bottom") }
    Marker { position = (36.2486, 137.9898); icon = DefaultMarkerIcon(label = "right bottom", labelPosition = "right bottom") }
}
```

มีแค่ `"center center"` (ค่าเริ่มต้น) ที่ป้ายกำกับจะอยู่ในหมุด ข้อความที่อยู่ในหมุดควรมีประมาณ 1–2 ตัวอักษร
