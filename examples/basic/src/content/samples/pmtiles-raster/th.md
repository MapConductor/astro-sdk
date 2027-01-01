---
title: ไทล์ภาพของ PMTiles
description: อ่านไทล์ที่รวมไว้ในไฟล์เดียว (PMTiles) จากเซิร์ฟเวอร์โดยตรงแล้วแสดงผล
category: extension
order: 4
---

ติดตั้ง `@mapconductor/astro-pmtiles` แล้วจะใช้ `PMTilesRasterLayer` ได้
ใน `url` ให้เขียนไฟล์ PMTiles (URL แบบ `http(s)://` หรือพาธแบบสัมพัทธ์จากเอกสารนี้)
ไม่ต้องเตรียมเซิร์ฟเวอร์ไทล์ แค่วางไฟล์ไว้ก็ซ้อนบนแผนที่ได้

```sh
npm install @mapconductor/astro-pmtiles
```

```mapconductor show-code
// มุมมองแผนที่ของ MapLibre
MapLibreMapView {
    // กล้องเริ่มต้น: จุดกึ่งกลาง (ละติจูด, ลองจิจูด) และ zoom (ยิ่งมากยิ่งขยาย)
    // ในที่นี้คือภูเขาวิตนีย์
    cameraPosition = MapCameraPosition(position = (36.5785, -118.2923), zoom = 13)

    // ซ้อนไทล์ภาพจาก PMTiles (ไฟล์ที่รวมไทล์ไว้เป็นไฟล์เดียว)
    // (astro-pmtiles) อ่านเฉพาะส่วนที่ต้องใช้ของไฟล์
    PMTilesRasterLayer {
        // ไฟล์ PMTiles เป็น URL แบบ https:// หรือพาธสัมพัทธ์จากเอกสารนี้
        url = "https://pmtiles.io/usgs-mt-whitney-8-15-webp-512.pmtiles"
        // การระบุแหล่งที่มา แสดงที่มุมขวาล่างของแผนที่ เป็น Markdown 1 บรรทัด
        attribution = "[USGS](https://www.usgs.gov/)"
    }
}
```

แผนที่ภูมิประเทศของ USGS บริเวณภูเขาวิตนีย์ (รัฐแคลิฟอร์เนีย)
