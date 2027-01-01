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
// มุมมองแผนที่ของ Google Maps สิ่งที่เขียนใน { } จะแสดงบนแผนที่นี้
// ต่างจากผู้ให้บริการอื่นแค่ชื่อนี้กับ mapDesign เท่านั้น
GoogleMapView {
    // กล้องเริ่มต้น: จุดกึ่งกลาง (ละติจูด, ลองจิจูด) และ zoom (ยิ่งมากยิ่งขยาย)
    cameraPosition = MapCameraPosition(position = (35.6812, 139.7671), zoom = 14)
    // ดีไซน์ของแผนที่ เลือกจาก GoogleMapDesign (Normal คือแผนที่ถนนมาตรฐาน)
    mapDesign = GoogleMapDesign.Normal

    // var คือค่าที่แผนที่จดจำไว้ ในที่นี้คือหมุดที่ถูกเลือกอยู่
    // null คือ "ยังไม่ได้เลือกอะไร" เมื่อค่าเปลี่ยน แผนที่จะถูกวาดใหม่
    var selected = null

    // วางหมุด (Marker) บนแผนที่ 1 อัน
    Marker {
        id = "tokyo-station"  // ชื่อของหมุด ใช้เมื่ออ้างถึงจากที่อื่น
        position = (35.6812, 139.7671)  // ตำแหน่งที่วาง (ละติจูด, ลองจิจูด)
        // หมุดมาตรฐาน fillColor คือสีพื้นแบบ "#RRGGBB" label คือตัวอักษรในหมุด
        icon = DefaultMarkerIcon(fillColor = "#e60012", label = "ส")
        // เมื่อหมุดถูกกด หมุดที่ถูกกดจะส่งมาที่ marker
        // จึงใส่ลงใน selected ให้อยู่ในสถานะ "ถูกเลือก"
        onClick { marker -> selected = marker }
    }

    // เมื่อกดส่วนอื่นของแผนที่ที่ไม่ใช่หมุด ให้ยกเลิกการเลือก
    onMapClick { selected = null }

    // บับเบิลข้างในจะแสดงบนแผนที่เฉพาะตอนที่ selected ไม่เป็น null
    if (selected != null) {
        // บับเบิล
        InfoBubble {
            marker = selected  // จะติดกับหมุดตัวไหน
            // เนื้อหาของบับเบิล ใน { } เป็น Markdown (**…** คือตัวหนา)
            content { **สถานีโตเกียว** }
        }
    }
}
```

ใช้ `GoogleMapView2D` ได้ด้วย
