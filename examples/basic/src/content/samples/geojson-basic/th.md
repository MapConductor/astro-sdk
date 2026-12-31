---
title: พื้นฐานของ GeoJSON
description: โหลดไฟล์ GeoJSON ที่วางไว้ข้างเอกสาร แล้ววาดรูปหลายเหลี่ยมที่มีรู
category: extension
order: 1
---

ติดตั้ง `@mapconductor/astro-geojson` แล้วจะใช้ `GeoJSONLayer` ได้ ไม่ต้องเขียนอะไรเพิ่มใน astro.config
ใส่ไฟล์ GeoJSON ไว้ใน `source` พาธแบบสัมพัทธ์จะอ้างอิงจากตำแหน่งของเอกสารนี้
ในที่นี้จะวาดรูปหลายเหลี่ยมของดูไบที่มีรู 2 รู (`./dubai.geojson`)

```sh
npm install @mapconductor/astro-geojson
```

```mapconductor show-code
MapLibreMapView {
    cameraPosition = MapCameraPosition(position = (25.255377, 55.3089185), zoom = 13)

    GeoJSONLayer {
        source = "./dubai.geojson"
        fillColor = "#3bb2d07f"
        strokeColor = "#1d7082"
        strokeWidth = 2
    }
}
```

สองหลักสุดท้ายของสี `"#rrggbbaa"` คือความทึบ (`7f` คือโปร่งแสงประมาณครึ่งหนึ่ง)
