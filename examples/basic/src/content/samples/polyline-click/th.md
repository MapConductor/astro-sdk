---
title: กดที่เส้น
description: เส้นจีโอเดสิก (สีแดง) และเส้นตรง (สีน้ำเงิน) กดที่เส้นแล้วจะวางหมุดสีเดียวกับเส้นนั้นที่ตำแหน่งที่กด
category: shape
order: 1
---

เชื่อมฮาเนดะ → ซานฟรานซิสโก → โฮโนลูลู ด้วยเส้นจีโอเดสิก (`geodesic = true` สีแดง) และเส้นตรง (สีน้ำเงิน)
`onClick` ของเส้นจะได้รับข้อมูลตอนที่กด (`event`) โดย `event.clicked` คือตำแหน่งที่กด และ `event.state` คือเส้นที่ถูกกด (รู้ `id` ของเส้นนั้นได้จาก `event.state.id`)

```mapconductor show-code
// มุมมองแผนที่ของ MapLibre
MapLibreMapView {
    // กล้องเริ่มต้น: จุดกึ่งกลาง (ละติจูด, ลองจิจูด) และ zoom (ยิ่งมากยิ่งขยาย)
    cameraPosition = MapCameraPosition(position = (35.5489, 139.7841), zoom = 4)

    // ตำแหน่งที่เส้นถูกกด เริ่มต้นเป็น null (ยังไม่ได้กด)
    var clickedAt = null
    // id ของเส้นที่ถูกกด
    var clickedLine = null

    // เส้นหลายช่วงแบบจีโอเดสิก (สีแดง) เชื่อมจุดใน points ตามลำดับ
    Polyline {
        id = "geodesic"  // ชื่อของเส้น ใช้แยกว่าเป็นเส้นไหนเมื่อถูกกด
        // ฮาเนดะ → ซานฟรานซิสโก → โฮโนลูลู แต่ละจุดคือ (ละติจูด, ลองจิจูด)
        points = [(35.5494, 139.7798), (37.6213, -122.3790), (21.3187, -157.9225)]
        geodesic = true  // เชื่อมระหว่างจุดด้วยเส้นทางที่สั้นที่สุดบนโลก (เส้นจีโอเดสิก)
        strokeColor = Color.Red  // สีของเส้น
        strokeWidth = 4.dp  // ความหนาของเส้น (dp = ความยาวบนหน้าจอ)
        // เมื่อเส้นถูกกด ข้อมูลตอนกดจะส่งมาที่ event
        // event.clicked คือตำแหน่งที่กด event.state คือเส้นที่ถูกกด
        onClick { event ->
            clickedAt = event.clicked
            clickedLine = event.state.id  // id ของเส้นที่ถูกกด
        }
    }

    // เส้นหลายช่วงที่เชื่อม 3 จุดเดียวกันด้วยเส้นตรง (สีน้ำเงิน)
    // ถ้าไม่เขียน geodesic จะเป็นเส้นตรง
    Polyline {
        id = "straight"  // ชื่อของเส้น
        points = [(35.5494, 139.7798), (37.6213, -122.3790), (21.3187, -157.9225)]
        strokeColor = Color.Blue  // สีน้ำเงิน
        strokeWidth = 4.dp
        // เมื่อถูกกด ให้จำตำแหน่งและ id แบบเดียวกัน
        onClick { event ->
            clickedAt = event.clicked
            clickedLine = event.state.id
        }
    }

    // กดที่ที่ไม่มีเส้นแล้ว ให้ลบหมุดที่วางไว้
    onMapClick { clickedAt = null }

    // ถ้าเส้นถูกกดอยู่ ให้วางหมุดที่ตำแหน่งที่กด
    if (clickedAt != null) {
        // ถ้าที่ถูกกดเป็นเส้นจีโอเดสิกใช้หมุดสีแดง ไม่เช่นนั้นใช้สีน้ำเงิน
        // คั่นด้วย ; เขียนไว้ใน 1 บรรทัด ส่งตำแหน่งจาก var ให้ position
        if (clickedLine == "geodesic") {
            Marker { id = "clicked"; position = clickedAt; icon = DefaultMarkerIcon(fillColor = Color.Red) }
        } else {
            Marker { id = "clicked"; position = clickedAt; icon = DefaultMarkerIcon(fillColor = Color.Blue) }
        }
    }
}
```

เส้นจีโอเดสิกคือเส้นทางที่สั้นที่สุดบนผิวโลก บนแผนที่จะดูเป็นเส้นโค้งที่โป่งไปทางละติจูดสูง
