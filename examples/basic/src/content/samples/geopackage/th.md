---
title: GeoPackage
description: แสดงไทล์ภาพถ่ายทางอากาศซ้อนกับฟีเจอร์อย่างอาคาร ถนน และทางรถไฟ จากไฟล์ .gpkg ไฟล์เดียว กดที่ฟีเจอร์แล้วจะแสดงแอตทริบิวต์ของมัน
category: extension
order: 7
---

GeoPackage (`.gpkg`) เป็นรูปแบบที่รวมไทล์แผนที่และฟีเจอร์ (อาคาร ถนน ฯลฯ) ไว้ในไฟล์เดียว
ไม่ต้องเตรียมเซิร์ฟเวอร์ แค่วางไฟล์ไว้ก็แสดงบนแผนที่ได้ เบราว์เซอร์จะไม่อ่านทั้งไฟล์ แต่อ่านเฉพาะส่วนที่จำเป็นสำหรับบริเวณที่มองเห็นอยู่

```sh
npm install @mapconductor/astro-geopackage @mapconductor/astro-vectortile
```

ไฟล์ `tokyo-station.gpkg` ของหน้านี้ (ประมาณ 4 MB) มีข้อมูลรอบสถานีโตเกียว 2 แบบ

- `tokyo_station`: ไทล์ภาพถ่ายทางอากาศ แสดงด้วย `GeoPackageRasterLayer`
- `building` `road` `railway` `waterarea` `label`: ฟีเจอร์ แสดงด้วย `VectorTileLayer` พร้อมสไตล์ (`features.style.json`) ที่กำหนดสีและความหนาของเส้น

```mapconductor show-code
// มุมมองแผนที่ของ MapLibre
MapLibreMapView {
    // กล้องเริ่มต้น: จุดกึ่งกลาง (ละติจูด, ลองจิจูด) และ zoom (ยิ่งมากยิ่งขยาย)
    // บริเวณรอบสถานีโตเกียว
    cameraPosition = MapCameraPosition(position = (35.6812, 139.7671), zoom = 16)

    // ฟีเจอร์ที่ถูกกด เริ่มต้นเป็น null
    var picked = null
    // ตำแหน่งที่กด ใช้เป็นตำแหน่งแสดงบับเบิล
    var clickedAt = null

    // ซ้อนไทล์ภาพ (ภาพถ่ายทางอากาศ) ที่อยู่ใน GeoPackage
    GeoPackageRasterLayer {
        url = "./tokyo-station.gpkg"  // ไฟล์ GeoPackage พาธสัมพัทธ์นับจากตำแหน่งของเอกสารนี้
        table = "tokyo_station"  // ชื่อตารางของไทล์ภาพในไฟล์
        // การระบุแหล่งที่มา แสดงที่มุมขวาล่างของแผนที่ เป็น Markdown 1 บรรทัด
        attribution = "ที่มา: [สถาบันข้อมูลภูมิสารสนเทศแห่งญี่ปุ่น](https://maps.gsi.go.jp/development/ichiran.html)"
    }

    // วาดฟีเจอร์อย่างอาคาร ถนน ทางรถไฟ ตามสไตล์
    // (ตำแหน่งข้อมูล geopackage://… และสีอยู่ใน features.style.json)
    VectorTileLayer {
        style = "./features.style.json"  // สไตล์ของ MapLibre เป็นไฟล์ที่อยู่ข้างเอกสารนี้
        zIndex = 1  // ลำดับการซ้อน ยิ่งมากยิ่งอยู่บน วาดไว้เหนือภาพถ่าย
        // เมื่อฟีเจอร์ถูกกด feature คือฟีเจอร์ที่ถูกกด position คือตำแหน่งที่กด
        onClick { feature, position ->
            picked = feature
            clickedAt = position
        }
    }

    // เมื่อแผนที่ถูกกด ให้ซ่อนบับเบิลก่อน
    onMapClick { clickedAt = null }

    // ถ้ามีฟีเจอร์ถูกกดอยู่ ให้แสดงบับเบิล
    if (clickedAt != null) {
        // บับเบิล ติดกับตำแหน่งที่กด
        InfoBubble {
            position = clickedAt  // แสดงที่ตำแหน่งที่กด
            // เนื้อหาเป็น Markdown ตรง {{ … }} จะใส่ค่าของ var
            // sourceLayer คือชื่อตาราง properties คือแอตทริบิวต์ของฟีเจอร์นั้น
            content {
                **{{ picked.sourceLayer }}** (id {{ picked.id }})

                รหัสประเภท {{ picked.properties.ftCode }} · {{ picked.properties.knj }}
            }
        }
    }
}
```

กดที่อาคาร ถนน หรือทางรถไฟ แล้วบับเบิลจะแสดงชื่อตารางของฟีเจอร์นั้น (`feature.sourceLayer`) และแอตทริบิวต์ (`feature.properties`)
ถ้าเป็นชื่อสถานที่ (`label`) ชื่อจะอยู่ใน `knj` กดที่ที่ว่างเพื่อปิด

ฟีเจอร์ที่ถูกกดจะค้นหาโดยใช้ดัชนี (R-tree) ภายใน GeoPackage และอ่านเฉพาะรอบ ๆ จุดที่กด
ไม่มีการอ่านทั้งไฟล์ใหม่ ฟีเจอร์ที่กดได้คือฟีเจอร์ในตารางของ GeoPackage ที่สไตล์วาดอยู่ และจะเลือกฟีเจอร์ที่วาดอยู่ด้านบน

## สไตล์ของฟีเจอร์

`features.style.json` เป็นสไตล์ของ MapLibre ตำแหน่งของข้อมูลเขียนต่อจาก `geopackage://` ถ้าเป็นไฟล์ที่อยู่ข้างเอกสารนี้ เขียนขึ้นต้นด้วย `./` ได้

```json
"sources": {
  "gpkg": { "type": "vector", "url": "geopackage://./tokyo-station.gpkg" }
},
"layers": [
  { "id": "building-0", "type": "fill", "source": "gpkg", "source-layer": "building",
    "paint": { "fill-color": "#f59e0b", "fill-opacity": 0.45 } }
]
```

ใน `source-layer` ให้เขียนชื่อตารางของ GeoPackage (เช่น `building`)

GeoPackage เหมาะกับการแสดงข้อมูลจำนวนมากด้วย แม้ไฟล์จะใหญ่หลายร้อย MB ก็อ่านเฉพาะส่วนที่จำเป็นสำหรับบริเวณที่มองเห็น จึงแสดงผลได้ทันทีที่เปิดหน้า (ถ้าเรียงฟีเจอร์ในไฟล์ตามตำแหน่งที่อยู่ใกล้กันไว้จะเร็วขึ้น)

ข้อมูล: สร้างโดยดัดแปลงจากข้อมูลของสถาบันข้อมูลภูมิสารสนเทศแห่งญี่ปุ่น (ภาพถ่ายทางอากาศแบบต่อเนื่อง และการทดลองให้บริการไทล์เวกเตอร์)
