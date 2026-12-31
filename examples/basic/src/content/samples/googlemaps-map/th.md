---
title: Google Maps
description: เปลี่ยนผู้ให้บริการแผนที่เป็น Google Maps เปลี่ยนแค่ชื่อมุมมองแผนที่และดีไซน์ ส่วนเนื้อหาข้างในเขียนเหมือนเดิม
category: provider
order: 2
---

ติดตั้ง `@mapconductor/astro-for-googlemaps` แล้วจะใช้ `GoogleMapView` ได้ หมุด บับเบิล และสิ่งอื่น ๆ ในแผนที่เขียนแบบเดียวกับ MapLibre

```sh
npm install @mapconductor/astro-for-googlemaps
```

แผนที่ของ Google Maps ต้องใช้ API key อย่าเขียนคีย์ลงใน Markdown ให้ใส่ไว้ใน `.env` ของเว็บไซต์เป็น `PUBLIC_GOOGLE_MAPS_API_KEY` แล้วการบิลด์จะอ่านจากที่นั่น
คีย์จะไปถึงเบราว์เซอร์ จึงควรจำกัดเว็บไซต์ที่ใช้คีย์ได้ให้เป็นโดเมนของคุณเอง

```sh
# .env (อย่าใส่ไว้ในรีโพซิทอรี)
PUBLIC_GOOGLE_MAPS_API_KEY=…
```

```mapconductor show-code
GoogleMapView {
    cameraPosition = MapCameraPosition(position = (35.6812, 139.7671), zoom = 14)
    mapDesign = GoogleMapDesign.Normal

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

ใช้ `GoogleMapView2D` ได้ด้วย
