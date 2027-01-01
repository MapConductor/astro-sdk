---
title: หมุดรูปภาพ
description: ใช้ ImageIcon ทำให้ไฟล์รูปภาพเป็นไอคอนของหมุด
category: marker
order: 3
---

ส่งรูปภาพที่จะใช้เป็นหมุดให้ `ImageIcon`

- รูปภาพที่วางไว้ในโฟลเดอร์เดียวกับ Markdown ให้เขียนเป็นพาธแบบสัมพัทธ์ เช่น `"./pin-red.png"` การบิลด์จะเผยแพร่ไฟล์นั้นเป็นไฟล์ของเว็บไซต์
- เขียน URL แบบ `https://` ก็ได้ ในกรณีนั้นเซิร์ฟเวอร์ของรูปภาพต้องอนุญาตการโหลดด้วย CORS
- รูปภาพจะถูกวาดเป็นสี่เหลี่ยมจัตุรัสขนาด `iconSize` รูปภาพที่สัดส่วนกว้างยาวไม่เท่ากัน ให้เติมขอบโปร่งใสให้เป็นสี่เหลี่ยมจัตุรัสไว้ก่อน
- `anchor` กำหนดว่าจุดใดของรูปภาพจะตรงกับตำแหน่งบนแผนที่ เป็นสัดส่วนเทียบกับความกว้างและความสูงของรูปภาพ `Offset(0.5, 1.0)` คือกึ่งกลางของขอบล่าง (ปลายหมุด)
- ถ้าใส่ `label` ข้อความจะซ้อนบนรูปภาพ

คลิกที่หมุดสีแดงแล้วสีจะเปลี่ยนไปตามลำดับ

```mapconductor show-code
// มุมมองแผนที่ของ MapLibre
MapLibreMapView {
    // กล้องเริ่มต้น: จุดกึ่งกลาง (ละติจูด, ลองจิจูด) และ zoom (ยิ่งมากยิ่งขยาย)
    cameraPosition = MapCameraPosition(position = (35.6812, 139.7671), zoom = 14)
    // แผนที่โทนสว่างที่ชื่อสถานที่เป็นภาษาญี่ปุ่น
    mapDesign = MapLibreDesign.OsmBrightJa

    // ไอคอนของหมุดสถานีโตเกียว เปลี่ยนทุกครั้งที่กด จึงเก็บไว้ใน var
    // ImageIcon คือไอคอนรูปภาพ ตัวแรกคือไฟล์ภาพ (พาธสัมพัทธ์จากเอกสารนี้)
    // iconSize คือความยาวด้านของสี่เหลี่ยมจัตุรัสที่วาดภาพ (dp = ความยาวบนหน้าจอ)
    // anchor คือจุดไหนของภาพที่ตรงกับตำแหน่ง เป็นสัดส่วนของความกว้าง・ความสูง
    // Offset(0.5, 1.0) คือกึ่งกลางขอบล่าง (ปลายหมุด)
    var station = ImageIcon("./pin-red.png", iconSize = 48.dp, anchor = Offset(0.5, 1.0))
    // ค่าที่จำสีปัจจุบัน วนตามลำดับ "red" → "blue" → "green"
    var color = "red"

    // ปุ่มที่กดแล้วคืนสู่สถานะแรก (หมุดสีแดง)
    ResetButton {}

    // หมุดของสถานีโตเกียว กดแล้วสีจะเปลี่ยน
    Marker {
        id = "station"  // ชื่อของหมุด
        position = (35.6812, 139.7671)  // ตำแหน่งที่วาง (ละติจูด, ลองจิจูด)
        icon = station  // ใช้ไอคอนจาก var ด้านบน
        // เมื่อถูกกด ดูสีปัจจุบันแล้วเปลี่ยนเป็นภาพของสีถัดไป
        // == คือ "เท่ากับ" แยกเป็น 3 กรณีด้วย if / else if / else
        onClick {
            if (color == "red") {  // ถ้าแดงเปลี่ยนเป็นน้ำเงิน
                color = "blue"
                station = ImageIcon("./pin-blue.png", iconSize = 48.dp, anchor = Offset(0.5, 1.0))
            } else if (color == "blue") {  // ถ้าน้ำเงินเปลี่ยนเป็นเขียว
                color = "green"
                station = ImageIcon("./pin-green.png", iconSize = 48.dp, anchor = Offset(0.5, 1.0))
            } else {  // นอกนั้น (เขียว) เปลี่ยนเป็นแดง
                color = "red"
                station = ImageIcon("./pin-red.png", iconSize = 48.dp, anchor = Offset(0.5, 1.0))
            }
        }
    }
    // หมุดของพระราชวังอิมพีเรียล ใส่ label แล้วจะซ้อนตัวอักษรบนภาพ
    // labelPosition คือตำแหน่งของป้ายกำกับ ("แนวนอน แนวตั้ง") "center bottom" คือใต้หมุด
    Marker {
        position = (35.6852, 139.7528)
        icon = ImageIcon("./pin-blue.png", iconSize = 40.dp, anchor = Offset(0.5, 1.0), label = "วัง", labelPosition = "center bottom")
    }
    // หมุดของกินซ่า (ภาพสีเขียว)
    Marker {
        position = (35.6745, 139.7700)
        icon = ImageIcon("./pin-green.png", iconSize = 40.dp, anchor = Offset(0.5, 1.0), label = "กินซ่า", labelPosition = "center bottom")
    }
}
```
