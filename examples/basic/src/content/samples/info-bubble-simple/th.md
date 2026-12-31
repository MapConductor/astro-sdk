---
title: พื้นฐานของบับเบิล
description: ติดบับเบิลที่มีแต่ข้อความให้หมุด เปิดอยู่ตั้งแต่แรก กดหมุดเพื่อเปิด และกดแผนที่เพื่อปิด
category: bubble
order: 1
---

วางหมุด 1 อันที่ซานฟรานซิสโก แล้วติดบับเบิลที่มีแต่ข้อความ บับเบิลจะเปิดอยู่ตั้งแต่แรก
ถ้าตั้งค่าเริ่มต้นของ `var selected` เป็น `id` ของหมุด (สตริง) บับเบิลจะอยู่ในสถานะเปิดตั้งแต่แรก

```mapconductor show-code
MapLibreMapView {
    cameraPosition = MapCameraPosition(position = (37.7749, -122.4194), zoom = 10)

    var selected = "simple-text-bubble"

    ResetButton {}

    Marker {
        id = "simple-text-bubble"
        position = (37.7749, -122.4194)
        icon = DefaultMarkerIcon(fillColor = "#2563eb", label = "SF", labelTextColor = Color.White)
        onClick { marker -> selected = marker }
    }

    onMapClick { selected = null }

    if (selected != null) {
        InfoBubble {
            marker = selected
            content { ซานฟรานซิสโก - เมืองแห่งโกลเดนเกต }
        }
    }
}
```

- กดที่หมุดแล้วบับเบิลจะเปิด
- กดที่ส่วนอื่นของแผนที่แล้วบับเบิลจะปิด

## วิธีอ่านโค้ด

โค้ดใต้แผนที่คือโค้ดบล็อกใน Markdown ที่ใช้เขียนแผนที่นี้

- `var selected` คือค่าที่จดจำว่ากำลังเปิดบับเบิลของหมุดใดอยู่ เมื่อค่าเปลี่ยน แผนที่จะถูกวาดใหม่
- `onClick { marker -> selected = marker }` ใส่หมุดที่ถูกกด และ `onMapClick { selected = null }` ทำให้ค่าว่าง
- `InfoBubble` ที่อยู่ใน `if (selected != null)` จะแสดงบนแผนที่เฉพาะตอนที่ `selected` ไม่ว่างเท่านั้น
