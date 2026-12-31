---
title: การจัดกลุ่มหมุด
description: อ่านที่ทำการไปรษณีย์ทั่วประเทศญี่ปุ่น 24,526 แห่งจากไฟล์ CSV หมุดที่อยู่ใกล้กันจะรวมเป็นกลุ่มและแสดงเป็นจำนวน เมื่อซูมเข้าก็จะแยกออกจากกัน
category: extension
order: 6
---

ติดตั้ง `@mapconductor/astro-marker-clustering` แล้วจะใช้ `MarkerClusterGroup` ได้
หมุดที่อยู่ข้างในซึ่งอยู่ใกล้กันบนหน้าจอจะถูกรวมเป็นกลุ่ม กดที่กลุ่มแล้วแผนที่จะซูมเข้า

ในตัวอย่างนี้อ่านที่ทำการไปรษณีย์ทั่วประเทศญี่ปุ่น 24,526 แห่งจากไฟล์ CSV ที่วางไว้ข้าง ๆ (`post-offices.csv`)
การเขียน `Marker { … }` ทีละอันสำหรับจำนวนมากขนาดนี้ไม่สมจริง จึงระบุไฟล์ด้วย `Markers { source = … }`
กดที่ที่ทำการไปรษณีย์แล้วบับเบิลจะแสดงชื่อและที่อยู่จากแถวนั้น

ไอคอนของกลุ่มกำหนดได้ด้วย `clusterIcons` ถ้าเรียง `ClusterIcon(minCount, icon)` ไว้
จะใช้ `icon` ของรายการที่มี `minCount` มากที่สุดซึ่งจำนวนหมุดไม่น้อยกว่าค่านั้น และจำนวนจะซ้อนเป็นป้ายกำกับ
ในตัวอย่างนี้เปลี่ยนภาพที่จุดแบ่ง 3 รายการ 10 รายการ และ 50 รายการ

```sh
npm install @mapconductor/astro-marker-clustering
```

```mapconductor show-code
MapLibreMapView {
    cameraPosition = MapCameraPosition(position = (35.681, 139.767), zoom = 11)
    mapDesign = MapLibreDesign.OsmBrightJa

    var selected = null

    MarkerClusterGroup {
        clusterRadiusPx = 60
        clusterIcons = [
            ClusterIcon(minCount = 3, icon = ImageIcon("./cluster-s.png", iconSize = 36.dp, anchor = Offset(0.5, 0.5), labelTextColor = Color.White)),
            ClusterIcon(minCount = 10, icon = ImageIcon("./cluster-m.png", iconSize = 44.dp, anchor = Offset(0.5, 0.5), labelTextColor = Color.White)),
            ClusterIcon(minCount = 50, icon = ImageIcon("./cluster-l.png", iconSize = 52.dp, anchor = Offset(0.5, 0.5), labelTextColor = Color.White)),
        ]
        Markers {
            source = "./post-offices.csv"
            onClick { marker -> selected = marker }
        }
    }

    onMapClick { selected = null }

    if (selected != null) {
        InfoBubble {
            marker = selected
            content {
                **{{ selected.extra.name }}**

                {{ selected.extra.address }}
            }
        }
    }
}
```

## อ่านจากไฟล์

`Markers` ตรงกับ `Markers(states)` ของ Android ไฟล์ที่เขียนไว้ใน `source` จะสร้างหมุด 1 อันต่อข้อมูล 1 รายการ
พร็อพเพอร์ตีอย่าง `icon` และ `onClick` จะติดกับหมุดทั้งหมดที่อ่านเข้ามา

| ไฟล์ | ตำแหน่ง | สิ่งที่อยู่ใน `extra` |
| --- | --- | --- |
| GeoJSON (`.geojson`) | พิกัดของจุด (`Point`, `MultiPoint`) | `properties` |
| CSV (`.csv`) | คอลัมน์ `latitude`, `longitude` (ใช้ `lat`, `lng` / `lon` ก็ได้) | คอลัมน์อื่น ๆ (แถวแรกคือชื่อคอลัมน์) |
| JSON (`.json`) | อาร์เรย์ของออบเจกต์ ใช้ชื่อรายการเดียวกับ CSV | รายการอื่น ๆ |

ถ้ามีรายการชื่อ `id` (สำหรับ GeoJSON คือ `id` ของฟีเจอร์) ค่านั้นจะเป็น id ของหมุด
แถวที่ไม่มีตำแหน่งจะถูกข้ามไป

ค่าที่อ่านเข้ามาจะอยู่ใน `extra` ของหมุด ถ้าใส่หมุดที่ถูกกดไว้ใน `var` ก็จะอ่านในบับเบิลได้แบบ `{{ selected.extra.name }}`
`Marker` ที่เขียนเองก็ใส่ค่าด้วย `extra { … }` ได้เช่นกัน

```kotlin
Marker {
    position = (35.680562, 139.769381)
    extra {
        name = "ที่ทำการไปรษณีย์ใต้ดินยาเอสึ"
        address = "ยาเอสึ 2-1"
    }
    onClick { marker -> selected = marker }
}
```

ข้อมูล: ที่ตั้งของที่ทำการไปรษณีย์ของ Japan Post
