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
// มุมมองแผนที่ของ Cesium สิ่งที่เขียนใน { } จะแสดงบนแผนที่นี้
// ต่างจากผู้ให้บริการอื่นแค่ชื่อนี้กับ mapDesign เท่านั้น
CesiumMapView {
    // กล้องเริ่มต้น: จุดกึ่งกลาง (ละติจูด, ลองจิจูด) และ zoom (ยิ่งมากยิ่งขยาย)
    cameraPosition = MapCameraPosition(position = (35.6812, 139.7671), zoom = 14)
    // ดีไซน์ของแผนที่ เลือกจาก CesiumDesign (Default คือหน้าตาค่าเริ่มต้น)
    mapDesign = CesiumDesign.Default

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

ไฟล์ Workers และไฟล์อื่น ๆ ของ Cesium จะโหลดจาก CDN ของ Cesium ในเวอร์ชันเดียวกับ `cesium` ที่ติดตั้งไว้
