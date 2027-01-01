---
title: ไทล์เวกเตอร์
description: วาดไทล์เวกเตอร์ด้วยสไตล์ของ MapLibre (style.json) ข้อมูลอ่านจากไฟล์ PMTiles โดยตรง
category: extension
order: 8
---

`VectorTileLayer` จะวาดไทล์เวกเตอร์บนแผนที่ตามสไตล์ของ MapLibre (`style.json`)
สไตล์คือไฟล์ที่วางไว้ข้างเอกสารนี้ (`florence.style.json`) สีและความหนาของเส้นกำหนดไว้ในไฟล์นั้น

```sh
npm install @mapconductor/astro-vectortile
```

ข้อมูลคือแผนที่ฟลอเรนซ์ (PMTiles) ที่ Protomaps เผยแพร่ ในสไตล์จะเขียนตำแหน่งของข้อมูลต่อจาก `pmtiles://` ไม่ต้องใช้เซิร์ฟเวอร์ไทล์

```mapconductor show-code
// มุมมองแผนที่ของ MapLibre
MapLibreMapView {
    // กล้องเริ่มต้น: จุดกึ่งกลาง (ละติจูด, ลองจิจูด) และ zoom (ยิ่งมากยิ่งขยาย)
    // ในที่นี้คือฟลอเรนซ์
    cameraPosition = MapCameraPosition(position = (43.7696, 11.2558), zoom = 14)

    // เลเยอร์ที่วาดเวกเตอร์ไทล์ (astro-vectortile)
    VectorTileLayer {
        // สไตล์ของ MapLibre (style.json) เป็นไฟล์ที่อยู่ข้างเอกสารนี้
        // ตำแหน่งข้อมูล・สี・ความหนาของเส้น กำหนดทั้งหมดในไฟล์นี้
        style = "./florence.style.json"
    }
}
```

`sources` ของสไตล์เขียนไว้แบบนี้

```json
"sources": {
  "protomaps": {
    "type": "vector",
    "url": "pmtiles://https://pmtiles.io/protomaps(vector)ODbL_firenze.pmtiles"
  }
}
```

ข้อมูล: © OpenStreetMap contributors (Protomaps)
