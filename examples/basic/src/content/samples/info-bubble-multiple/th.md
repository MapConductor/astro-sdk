---
title: บับเบิลหลายอัน
description: ติดบับเบิลให้แต่ละจุดทั้ง 3 จุด เปิดปิดด้วยหมุด และกดที่แผนที่เพื่อปิดทั้งหมด
category: bubble
order: 3
---

ติดบับเบิลของแต่ละจุดให้ 3 จุดในซานฟรานซิสโก ตอนเริ่มต้นบับเบิลทั้งหมดจะเปิดอยู่
บับเบิลแต่ละอันมี `var` ของตัวเอง 1 ตัว และใช้ `if` เลือกว่าจะแสดงหรือไม่

```mapconductor show-code
// มุมมองแผนที่ของ MapLibre
MapLibreMapView {
    // กล้องเริ่มต้น: จุดกึ่งกลาง (ละติจูด, ลองจิจูด) และ zoom (ยิ่งมากยิ่งขยาย)
    cameraPosition = MapCameraPosition(position = (37.7955, -122.4300), zoom = 12)

    // บับเบิลแต่ละอันมี var ของตัวเอง 1 ตัวไว้จำว่าเปิดอยู่หรือไม่
    // true (เปิดอยู่) / false (ปิดอยู่) เริ่มต้นเปิดอยู่ทั้งหมด
    var bridgeOpen = true
    var towerOpen = true
    var pierOpen = true

    // 1: สะพานโกลเดนเกต
    Marker {
        id = "golden-gate-bridge"  // ชื่อของหมุด InfoBubble ด้านล่างใช้ชื่อนี้อ้างถึง
        position = (37.8199, -122.4783)  // (ละติจูด, ลองจิจูด)
        icon = DefaultMarkerIcon(fillColor = "#dc2626", label = "1")  // หมุดสีแดงที่มี "1"
        // เมื่อถูกกด ให้สลับเปิด/ปิด
        // ถ้าเปิดอยู่ให้เป็น false ถ้าปิดอยู่ให้เป็น true
        onClick {
            if (bridgeOpen) { bridgeOpen = false } else { bridgeOpen = true }
        }
    }
    // 2: หอคอยคอยต์ (กดแล้วสลับ towerOpen)
    Marker {
        id = "coit-tower"  // ชื่อของหมุด
        position = (37.8024, -122.4058)
        icon = DefaultMarkerIcon(fillColor = "#2563eb", label = "2")
        onClick {
            if (towerOpen) { towerOpen = false } else { towerOpen = true }
        }
    }
    // 3: ท่าเรือ 39 (กดแล้วสลับ pierOpen)
    Marker {
        id = "pier-39"  // ชื่อของหมุด
        position = (37.8087, -122.4098)
        icon = DefaultMarkerIcon(fillColor = "#16a34a", label = "3")
        onClick {
            if (pierOpen) { pierOpen = false } else { pierOpen = true }
        }
    }

    // เมื่อกดส่วนอื่นของแผนที่ที่ไม่ใช่หมุด ให้ปิดทั้งหมด
    // การเปลี่ยนแปลงในอีเวนต์เดียวจะถูกรวมแล้ววาดใหม่ครั้งเดียว
    onMapClick {
        bridgeOpen = false
        towerOpen = false
        pierOpen = false
    }

    // แสดงบับเบิลของ 1 เฉพาะตอนที่ bridgeOpen เป็น true
    if (bridgeOpen) {
        InfoBubble {
            marker = "golden-gate-bridge"  // อ้างถึงหมุดด้วย id (สตริง)
            // เนื้อหาเป็น Markdown (**…** คือตัวหนา)
            content { **Golden Gate Bridge** }
        }
    }
    // บับเบิลของ 2
    if (towerOpen) {
        InfoBubble {
            marker = "coit-tower"
            content { **Coit Tower** }
        }
    }
    // บับเบิลของ 3
    if (pierOpen) {
        InfoBubble {
            marker = "pier-39"
            content { **Pier 39** }
        }
    }
}
```
