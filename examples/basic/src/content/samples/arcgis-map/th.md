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
ArcGISMapView {
    cameraPosition = MapCameraPosition(position = (35.6586, 139.7454), zoom = 15, tilt = 60)
    mapDesign = ArcGISDesign.Streets

    Marker { position = (35.6586, 139.7454); icon = DefaultMarkerIcon(label = "ห") }
}
```

## แผนที่ 2D (ArcGISMapView2D)

`ArcGISMapView2D` เป็นแผนที่แบบแบน กดที่หมุดแล้วบับเบิลจะเปิดขึ้น

```mapconductor show-code
ArcGISMapView2D {
    cameraPosition = MapCameraPosition(position = (35.6812, 139.7671), zoom = 14)
    mapDesign = ArcGISDesign.LightGray

    var selected = null

    Marker {
        id = "station"
        position = (35.6812, 139.7671)
        icon = DefaultMarkerIcon(fillColor = Color.Red, label = "ส", labelTextColor = Color.White)
        onClick { marker -> selected = marker }
    }

    onMapClick { selected = null }

    if (selected != null) {
        InfoBubble {
            marker = selected
            content { **สถานีโตเกียว** — บนแผนที่ 2D ของ ArcGIS ก็เขียนบับเบิลแบบเดียวกัน }
        }
    }
}
```
