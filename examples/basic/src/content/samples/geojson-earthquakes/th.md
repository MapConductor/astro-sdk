---
title: แผ่นดินไหวทั่วโลก (กดที่ฟีเจอร์)
description: แผ่นดินไหวขนาด 4.5 ขึ้นไปที่เกิดขึ้นในช่วง 30 วันล่าสุด กดที่จุดแล้วบับเบิลจะแสดงขนาด สถานที่ และวันเวลาของแผ่นดินไหวนั้น
category: extension
order: 2
---

วาด GeoJSON ข้อมูลแผ่นดินไหวที่สำนักงานสำรวจทางธรณีวิทยาสหรัฐฯ (USGS) เผยแพร่ เป็นจุดสีแดงบนแผนที่
จะเห็นว่าจุดส่วนใหญ่เรียงตัวตามแนวรอยต่อของแผ่นเปลือกโลกที่ล้อมรอบมหาสมุทรแปซิฟิก

เมื่อกดที่จุด ข้อมูลของแผ่นดินไหวนั้นจะส่งไปที่ `onClick` โดย `feature` คือแผ่นดินไหวที่ถูกกด (GeoJSON 1 รายการ) และ `position` คือตำแหน่งที่กด
ในตัวอย่างนี้จะเก็บแผ่นดินไหวที่ถูกกดไว้ใน `var quake` แล้วแสดงข้อมูลในเนื้อหาของบับเบิลแบบ `{{ quake.properties.mag }}`

```mapconductor show-code
MapLibreMapView2D {
    cameraPosition = MapCameraPosition(position = (15.0, 160.0), zoom = 1.3)
    mapDesign = MapLibreDesign.MapTilerBasicJa

    var quake = null
    var clickedAt = null

    GeoJSONLayer {
        source = "./earthquakes.geojson"
        fillColor = "#dc2626cc"
        strokeColor = Color.White
        strokeWidth = 1
        pointRadius = 4
        onClick { feature, position ->
            quake = feature
            clickedAt = position
        }
    }

    onMapClick { clickedAt = null }

    if (clickedAt != null) {
        InfoBubble {
            position = clickedAt
            content {
                **ขนาด {{ quake.properties.mag }}**

                {{ quake.properties.place }}<br>
                {{ quake.properties.date }} · ความลึก {{ quake.properties.depth }} km
            }
        }
    }
}
```

## แสดงค่าในบับเบิล

เขียน `{{ ตัวแปร }}` ไว้ในเนื้อหาของบับเบิล แล้วค่าของตัวแปรนั้นจะถูกใส่ลงในตำแหน่งนั้น ใช้ `.` ไล่เข้าไปเพื่ออ่านแอตทริบิวต์ของ GeoJSON (`properties`) ได้ด้วย
เมื่อค่าเปลี่ยน ข้อความในบับเบิลก็จะเปลี่ยนตาม เขียนการคำนวณหรือฟังก์ชันไม่ได้ ทำได้เพียงแสดงค่าตามที่เป็น

- กดที่จุดแล้วบับเบิลของแผ่นดินไหวนั้นจะแสดงขึ้น
- กดที่จุดอื่น บับเบิลจะย้ายไปที่จุดนั้น และเนื้อหาจะเปลี่ยนเป็นของแผ่นดินไหวนั้น
- กดที่ที่ไม่มีจุด บับเบิลจะหายไป (`onMapClick` จะถูกเรียกก็ต่อเมื่อไม่ได้กดโดนจุดใดเลย)

ข้อมูล: [USGS Earthquake Hazards Program](https://earthquake.usgs.gov/earthquakes/feed/v1.0/geojson.php) (ช่วง 30 วันล่าสุด ณ วันที่ 2026-12-30 ขนาด M4.5 ขึ้นไป) เป็นสาธารณสมบัติ
