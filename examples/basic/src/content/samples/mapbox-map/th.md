---
title: Mapbox
description: เปลี่ยนผู้ให้บริการแผนที่เป็น Mapbox เปลี่ยนแค่ชื่อมุมมองแผนที่และดีไซน์ ส่วนเนื้อหาข้างในเขียนเหมือนเดิม
category: provider
order: 3
---

ติดตั้ง `@mapconductor/astro-for-mapbox` แล้วจะใช้ `MapboxMapView` ได้ หมุด บับเบิล และสิ่งอื่น ๆ ในแผนที่เขียนแบบเดียวกับ MapLibre

```sh
npm install @mapconductor/astro-for-mapbox
```

แผนที่ของ Mapbox ต้องใช้ API key อย่าเขียนคีย์ลงใน Markdown ให้ใส่ไว้ใน `.env` ของเว็บไซต์เป็น `PUBLIC_MAPBOX_ACCESS_TOKEN` แล้วการบิลด์จะอ่านจากที่นั่น
คีย์จะไปถึงเบราว์เซอร์ จึงควรจำกัดเว็บไซต์ที่ใช้คีย์ได้ให้เป็นโดเมนของคุณเอง

```sh
# .env (อย่าใส่ไว้ในรีโพซิทอรี)
PUBLIC_MAPBOX_ACCESS_TOKEN=…
```

```mapconductor show-code
MapboxMapView {
    cameraPosition = MapCameraPosition(position = (35.6812, 139.7671), zoom = 14)
    mapDesign = MapboxMapDesign.Streets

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

ใช้ `MapboxMapView2D` ได้ด้วย
