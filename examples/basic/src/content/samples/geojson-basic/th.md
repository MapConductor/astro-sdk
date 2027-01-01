---
title: พื้นฐาน GeoJSON
description: อ่านไฟล์ GeoJSON ที่วางไว้ข้างเอกสาร แล้ววาดรูปหลายเหลี่ยมที่มีรู
category: extension
order: 1
---

ติดตั้ง `@mapconductor/astro-geojson` แล้วจะใช้ `GeoJSONLayer` ได้ ไม่ต้องเพิ่มอะไรใน astro.config
ใส่ไฟล์ GeoJSON ไว้ที่ `source` พาธแบบสัมพัทธ์จะอ้างอิงจากตำแหน่งของเอกสารนี้
ในตัวอย่างนี้จะวาดรูปหลายเหลี่ยมในดูไบที่มีรู 2 รู (`./dubai.geojson`)

```sh
npm install @mapconductor/astro-geojson
```

```mapconductor show-code
// มุมมองแผนที่ของ MapLibre
MapLibreMapView {
    // กล้องเริ่มต้น: จุดกึ่งกลาง (ละติจูด, ลองจิจูด) และ zoom (ยิ่งมากยิ่งขยาย)
    // ในที่นี้คือดูไบ
    cameraPosition = MapCameraPosition(position = (25.255377, 55.3089185), zoom = 13)

    // เลเยอร์ที่อ่านไฟล์ GeoJSON แล้ววาด (astro-geojson)
    GeoJSONLayer {
        source = "./dubai.geojson"  // ไฟล์ GeoJSON พาธสัมพัทธ์นับจากตำแหน่งของเอกสารนี้
        // สีพื้นของพื้นที่ 2 หลักท้ายของ "#RRGGBBAA" คือความทึบ (7f คือโปร่งราวครึ่งหนึ่ง)
        fillColor = "#3bb2d07f"
        strokeColor = "#1d7082"  // สีของเส้นขอบ
        strokeWidth = 2  // ความหนาของเส้นขอบ (px บนหน้าจอ)
    }
}
```

ในสี `"#rrggbbaa"` เลข 2 หลักสุดท้ายคือความทึบ (`7f` จะโปร่งแสงประมาณครึ่งหนึ่ง)
