---
title: แอนิเมชันของหมุด
description: ตกลงมา (Drop) และเด้ง (Bounce) กดที่หมุดแล้วแอนิเมชันนั้นจะเล่น
category: marker
order: 1
---

ถ้าเขียน `MarkerAnimation.Drop` หรือ `MarkerAnimation.Bounce` ไว้ที่ `animation` หมุดจะเคลื่อนไหวเมื่อแสดงบนแผนที่
ถ้ากำหนดค่า `animation` ใหม่อีกครั้งตอนกดหมุด แอนิเมชันจะเล่นอีกครั้ง

```mapconductor show-code
// มุมมองแผนที่ของ MapLibre
MapLibreMapView {
    // กล้องเริ่มต้น: จุดกึ่งกลาง (ละติจูด, ลองจิจูด) และ zoom (ยิ่งมากยิ่งขยาย)
    cameraPosition = MapCameraPosition(position = (35.6812, 139.7671), zoom = 15)

    // หมุดที่ตกลงมาจากด้านบน
    Marker {
        id = "drop"  // ชื่อของหมุด
        position = (35.6830, 139.7650)  // ตำแหน่งที่วาง (ละติจูด, ลองจิจูด)
        icon = DefaultMarkerIcon(fillColor = "#2563eb", label = "Drop")  // หมุดสีน้ำเงิน
        animation = MarkerAnimation.Drop  // ตกลงมาจากด้านบนเมื่อแสดงบนแผนที่
        // เมื่อถูกกด ให้กำหนด animation ของหมุดนั้นใหม่ → จะเคลื่อนไหวอีกครั้ง
        // กำหนดค่าให้พร็อพเพอร์ตีของหมุดที่ส่งมาได้โดยตรง เช่น marker.animation
        onClick { marker -> marker.animation = MarkerAnimation.Drop }
    }

    // หมุดที่เด้ง
    Marker {
        id = "bounce"  // ชื่อของหมุด
        position = (35.6795, 139.7692)
        icon = DefaultMarkerIcon(fillColor = "#dc2626", label = "Bounce")  // หมุดสีแดง
        animation = MarkerAnimation.Bounce  // เด้งเมื่อแสดงบนแผนที่
        // เมื่อถูกกด ให้เด้งอีกครั้ง
        onClick { marker -> marker.animation = MarkerAnimation.Bounce }
    }
}
```
