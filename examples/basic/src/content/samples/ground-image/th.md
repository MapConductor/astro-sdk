---
title: วางภาพบนพื้นแผนที่
description: กำหนดมุม 2 มุม (ตะวันตกเฉียงใต้และตะวันออกเฉียงเหนือ) แล้ววางภาพถ่ายทางอากาศลงบนพื้นแผนที่
category: layer
order: 2
---

`GroundImage` จะวางภาพลงในสี่เหลี่ยม (`bounds`) บนแผนที่ พาธแบบสัมพัทธ์ของ `imageUrl` จะอ้างอิงจากตำแหน่งของเอกสารนี้
ในตัวอย่างนี้วางภาพถ่ายทางอากาศของมหาวิทยาลัยเอสวาตินี แล้วล้อมกรอบของภาพด้วยเส้น

```mapconductor show-code
MapLibreMapView {
    cameraPosition = MapCameraPosition(position = (-26.4792, 31.3062), zoom = 15)

    GroundImage {
        bounds = GeoRectBounds(southWest = (-26.484901, 31.299598), northEast = (-26.473569, 31.312881))
        imageUrl = "./university_of_eswatini.png"
        opacity = 1.0
    }

    Polyline {
        points = [(-26.473569, 31.312881), (-26.473569, 31.299598), (-26.484901, 31.299598), (-26.484901, 31.312881), (-26.473569, 31.312881)]
        strokeColor = "#ff0000"
        strokeWidth = 2.dp
    }
}
```
