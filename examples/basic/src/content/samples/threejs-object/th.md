---
title: ซ้อนวัตถุ 3 มิติของ three.js
description: เขียนแผนที่ด้วย DSL และวางวัตถุ 3 มิติของ three.js ไว้ที่พิกัดของสถานีโตเกียวด้วยสคริปต์ของหน้า
category: script
order: 1
---

สิ่งที่เขียนด้วย DSL ไม่ได้ ให้ใช้ร่วมกับสคริปต์ของหน้า ถ้ากำหนด `id` ของแผนที่ไว้ สคริปต์จะดึงแผนที่นั้นได้ด้วย
`getMapView("threejs-map")`

ในตัวอย่างนี้เขียนแผนที่ด้วย DSL แล้วใช้สคริปต์ซ้อนวัตถุ 3 มิติที่หมุนอยู่ ([three.js](https://threejs.org/)) ไว้ที่พิกัดของสถานีโตเกียว
แม้จะเลื่อนหรือซูมแผนที่ วัตถุ 3 มิติก็จะติดตามสถานีโตเกียวไปด้วย

```mapconductor show-code
// มุมมองแผนที่ของ MapLibre วัตถุ 3 มิติจะถูกซ้อนโดยสคริปต์ของหน้านี้
MapLibreMapView {
    id = "threejs-map"  // ชื่อที่สคริปต์ใช้อ้างถึงด้วย getMapView
    // กล้องเริ่มต้น: จุดกึ่งกลาง (ละติจูด, ลองจิจูด), zoom (ยิ่งมากยิ่งขยาย)
    // tilt คือเอียงจากมุมมองด้านบนกี่องศา (45 คือมองลงมาเฉียง ๆ)
    cameraPosition = MapCameraPosition(position = (35.6812, 139.7671), zoom = 16, tilt = 45)
    // แผนที่โทนสว่างที่ชื่อสถานที่เป็นภาษาญี่ปุ่น
    mapDesign = MapLibreDesign.OsmBrightJa
}
```

สคริปต์ (`script.ts`):

```ts
// ฟังก์ชันสร้างพิกัด (GeoPoint)
import { createGeoPoint } from '@mapconductor/js-sdk-core';
// ฟังก์ชันดึงมุมมองแผนที่ในเอกสารด้วย id
import { getMapView } from '@mapconductor/astro-sdk/client';
// ซ้อนวัตถุ 3 มิติของ three.js บนแผนที่ (ไฟล์ในโฟลเดอร์เดียวกัน)
import { mountThreeMapObject } from './threeMapObject';

// ตำแหน่งที่วางวัตถุ 3 มิติ ในสคริปต์เขียนละติจูด・ลองจิจูดด้วยชื่อ
const TOKYO_STATION = createGeoPoint({ latitude: 35.6812, longitude: 139.7671 });

async function start() {
  // มุมมองแผนที่ที่เขียนไว้ใน DSL ว่า id = "threejs-map"
  const map = getMapView('threejs-map');
  // รอจนกว่าองค์ประกอบมุมมองแผนที่จะใช้งานได้
  await customElements.whenDefined(map.localName);
  // รอจนกว่าแผนที่จะโหลดเสร็จ
  await map.loaded;
  // ส่งสถานะของแผนที่ (map.state) และตำแหน่ง แล้ววางวัตถุ 3 มิติ
  mountThreeMapObject(map.state, TOKYO_STATION);
}
void start();
```

`threeMapObject.ts` จะซ้อนหน้าจอของ three.js ไว้บนแผนที่ แล้วหาตำแหน่งบนหน้าจอจากพิกัดของแผนที่เพื่อวางวัตถุ 3 มิติ
