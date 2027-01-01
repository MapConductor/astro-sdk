---
title: ArcGIS
description: เปลี่ยนผู้ให้บริการแผนที่เป็น ArcGIS เปลี่ยนแค่ชื่อมุมมองแผนที่ ส่วนเนื้อหาข้างในเขียนเหมือนเดิม
category: provider
order: 1
---

ผู้ให้บริการแผนที่เลือกได้จากชื่อมุมมองแผนที่ เปลี่ยน `MapLibreMapView` เป็น `ArcGISMapView` แล้วหมุดและรูปทรงเดิมจะแสดงบนแผนที่ ArcGIS

## การเตรียม

ติดตั้งผู้ให้บริการ ArcGIS ไลบรารีแผนที่ (`@arcgis/core`) จะติดตั้งมาพร้อมกัน

```sh
npm install @mapconductor/astro-for-arcgis
```

แผนที่ของ ArcGIS ต้องใช้ API key อย่าเขียนคีย์ลงใน Markdown ให้ใส่ไว้ใน `.env` ของเว็บไซต์เป็น `PUBLIC_ARCGIS_API_KEY` แล้วการบิลด์จะอ่านจากที่นั่น

```sh
# .env (อย่าใส่ไว้ในรีโพซิทอรี)
PUBLIC_ARCGIS_API_KEY=…
```

คีย์จะไปถึงเบราว์เซอร์ (แผนที่เว็บของ ArcGIS เป็นแบบนี้ทั้งหมด) ในการตั้งค่าของ ArcGIS Location Platform ให้จำกัดเว็บไซต์ที่ใช้คีย์ได้ให้เป็นโดเมนของคุณเอง

## แผนที่ 3D (ArcGISMapView)

`ArcGISMapView` เป็นแผนที่ลูกโลก 3D ใส่ `tilt` แล้วจะมองลงมาแบบเอียง เลือกดีไซน์จาก `ArcGISDesign`

```mapconductor show-code
// มุมมองแผนที่ 3D (ลูกโลก) ของ ArcGIS แค่เปลี่ยนชื่อก็เปลี่ยนผู้ให้บริการได้
ArcGISMapView {
    // กล้องเริ่มต้น: จุดกึ่งกลาง (ละติจูด, ลองจิจูด), zoom (ยิ่งมากยิ่งขยาย)
    // tilt คือเอียงจากมุมมองด้านบนกี่องศา (60 คือมองลงมาเฉียง ๆ)
    cameraPosition = MapCameraPosition(position = (35.6586, 139.7454), zoom = 15, tilt = 60)
    // ดีไซน์ของแผนที่ เลือกจาก ArcGISDesign (Streets คือแผนที่ถนน)
    mapDesign = ArcGISDesign.Streets

    // หมุดของโตเกียวทาวเวอร์ คั่นด้วย ; จะเขียนใน 1 บรรทัดได้
    // position คือ (ละติจูด, ลองจิจูด) icon คือหมุดมาตรฐานที่มีตัวอักษร "ห"
    Marker { position = (35.6586, 139.7454); icon = DefaultMarkerIcon(label = "ห") }
}
```

## แผนที่ 2D (ArcGISMapView2D)

`ArcGISMapView2D` เป็นแผนที่แบบแบน กดที่หมุดแล้วบับเบิลจะเปิดขึ้น

```mapconductor show-code
// มุมมองแผนที่แบบแบน (2D) ของ ArcGIS
ArcGISMapView2D {
    // กล้องเริ่มต้น: จุดกึ่งกลาง (ละติจูด, ลองจิจูด) และ zoom (ยิ่งมากยิ่งขยาย)
    cameraPosition = MapCameraPosition(position = (35.6812, 139.7671), zoom = 14)
    // ดีไซน์สีเทาอ่อน
    mapDesign = ArcGISDesign.LightGray

    // var คือค่าที่แผนที่จดจำไว้ ในที่นี้คือหมุดที่ถูกเลือกอยู่
    // null คือ "ยังไม่ได้เลือกอะไร"
    var selected = null

    // หมุดของสถานีโตเกียว
    Marker {
        id = "station"  // ชื่อของหมุด
        position = (35.6812, 139.7671)  // ตำแหน่งที่วาง (ละติจูด, ลองจิจูด)
        // หมุดมาตรฐาน fillColor คือสีพื้น label คือตัวอักษรในหมุด
        // labelTextColor คือสีของตัวอักษรนั้น
        icon = DefaultMarkerIcon(fillColor = Color.Red, label = "ส", labelTextColor = Color.White)
        // ใส่หมุดที่ถูกกด (marker) ลงใน selected
        onClick { marker -> selected = marker }
    }

    // เมื่อกดส่วนอื่นของแผนที่ที่ไม่ใช่หมุด ให้ยกเลิกการเลือก
    onMapClick { selected = null }

    // แสดงบับเบิลเฉพาะตอนที่ selected ไม่เป็น null
    if (selected != null) {
        // บับเบิล
        InfoBubble {
            marker = selected  // จะติดกับหมุดตัวไหน
            // เนื้อหาของบับเบิล ใน { } เป็น Markdown (**…** คือตัวหนา)
            content { **สถานีโตเกียว** — บนแผนที่ 2D ของ ArcGIS ก็เขียนบับเบิลแบบเดียวกัน }
        }
    }
}
```
