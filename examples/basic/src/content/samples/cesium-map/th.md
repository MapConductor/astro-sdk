---
title: Cesium
description: เปลี่ยนผู้ให้บริการแผนที่เป็น Cesium เปลี่ยนแค่ชื่อมุมมองแผนที่และดีไซน์ ส่วนเนื้อหาข้างในเขียนเหมือนเดิม
category: provider
order: 13
---

ติดตั้ง `@mapconductor/astro-for-cesium` แล้วจะใช้ `CesiumMapView` ได้ หมุด บับเบิล และสิ่งอื่น ๆ ในแผนที่เขียนแบบเดียวกับ MapLibre

```sh
npm install @mapconductor/astro-for-cesium
```

ไม่ต้องใช้ API key

```mapconductor show-code
CesiumMapView {
    cameraPosition = MapCameraPosition(position = (35.6812, 139.7671), zoom = 14)
    mapDesign = CesiumDesign.Default

    var selected = null

    Marker {
        id = "tokyo-station"
        position = (35.6812, 139.7671)
        icon = DefaultMarkerIcon(fillColor = "#e60012", label = "ส")
        onClick { marker -> selected = marker }
    }

    onMapClick { selected = null }

    if (selected != null) {
        InfoBubble {
            marker = selected
            content { **สถานีโตเกียว** }
        }
    }
}
```

ไฟล์ Workers และไฟล์อื่น ๆ ของ Cesium จะโหลดจาก CDN ของ Cesium ในเวอร์ชันเดียวกับ `cesium` ที่ติดตั้งไว้
