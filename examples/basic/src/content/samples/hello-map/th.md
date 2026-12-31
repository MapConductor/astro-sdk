---
title: แผนที่แรกของคุณ
description: เขียนแผนที่ในโค้ดบล็อกของ Markdown สร้างทีละขั้นใน 4 ขั้น ตั้งแต่แผนที่ หมุด ไปจนถึงบับเบิล
category: start
order: 1
---

ใน MapConductor for Astro ถ้าเขียนโค้ดบล็อก ```` ```mapconductor ```` ไว้ใน Markdown ตรงนั้นจะกลายเป็นแผนที่
ใต้แผนที่ของแต่ละขั้นจะมีโค้ดบล็อกที่ใช้เขียนแผนที่นั้นแสดงไว้
ไม่ต้องเขียน JavaScript ชื่อขององค์ประกอบและพร็อพเพอร์ตีเหมือนกับ MapConductor รุ่นอื่น (Android, iOS, React) จึงใช้วิธีเขียนที่เรียนรู้มาได้เลย

## 0. การเตรียม

ติดตั้งตัวหลักของ MapConductor (`@mapconductor/astro-sdk`) และผู้ให้บริการแผนที่ (ถ้าเป็น MapLibre คือ
`@mapconductor/astro-for-maplibre`) ลงในโปรเจกต์ Astro ไลบรารีแผนที่ (`maplibre-gl`) จะติดตั้งมาพร้อมกับผู้ให้บริการ

```sh
npm install @mapconductor/astro-sdk @mapconductor/astro-for-maplibre
```

เพิ่ม integration 1 บรรทัดใน `astro.config.mjs` เท่านี้โค้ดบล็อก ```` ```mapconductor ```` ก็จะกลายเป็นแผนที่
ผู้ให้บริการและแพ็กเกจส่วนขยายที่ติดตั้งไว้จะถูกค้นพบโดยอัตโนมัติ จึงไม่ต้องเพิ่มอะไรอีก

```js
import { defineConfig } from 'astro/config';
import mapconductor from '@mapconductor/astro-sdk/integration';

export default defineConfig({
  integrations: [mapconductor()],
});
```

ส่วนขยายอย่าง GeoJSON หรือการจัดกลุ่มหมุด ให้ติดตั้งเพิ่มเมื่อต้องใช้ เช่น `@mapconductor/astro-geojson` (เขียนไว้ในหน้าของแต่ละตัวอย่าง)

## 1. วางแผนที่

เขียนชื่อมุมมองแผนที่ (`MapLibreMapView`) แล้วกำหนดตำแหน่งกล้องเริ่มต้นและดีไซน์ พิกัดเขียนเป็น `(ละติจูด, ลองจิจูด)`

```mapconductor show-code
MapLibreMapView {
    cameraPosition = MapCameraPosition(position = (35.6812, 139.7671), zoom = 14)
    mapDesign = MapLibreDesign.OsmBrightJa
}
```

## 2. วางหมุด

เขียน `Marker` ไว้ในบล็อกของแผนที่ ใช้ `icon` เปลี่ยนสีหรือตัวอักษรของหมุดได้

```mapconductor show-code
MapLibreMapView {
    cameraPosition = MapCameraPosition(position = (35.6812, 139.7671), zoom = 14)
    mapDesign = MapLibreDesign.OsmBrightJa

    Marker {
        id = "tokyo-station"
        position = (35.6812, 139.7671)
        icon = DefaultMarkerIcon(fillColor = "#e60012", label = "ส")
    }
}
```

## 3. กดแล้วแสดงบับเบิล

`var` คือค่าที่แผนที่นั้นจดจำไว้ (ในที่นี้คือหมุดที่ถูกเลือกอยู่)
เมื่อเปลี่ยน `var` ใน `onClick` ของหมุด แผนที่จะถูกวาดใหม่และบับเบิลจะแสดงขึ้น กดที่ส่วนอื่นของแผนที่แล้วบับเบิลจะหายไป
เนื้อหาในบับเบิลเขียนด้วย Markdown

```mapconductor show-code
MapLibreMapView {
    cameraPosition = MapCameraPosition(position = (35.6812, 139.7671), zoom = 14)
    mapDesign = MapLibreDesign.OsmBrightJa

    var selected = null

    Marker {
        id = "tokyo-station"
        position = (35.6812, 139.7671)
        icon = DefaultMarkerIcon(fillColor = "#e60012", label = "ส")
        onClick { marker -> selected = marker }
    }

    onMapClick { selected = null }

    if (selected != null) {
        InfoBubble {
            marker = selected
            content {
                **สถานีโตเกียว**

                อาคารสถานีอิฐแดงที่เปิดให้บริการในปี 1914
            }
        }
    }
}
```

## 4. ซ้อนรูปทรง

วงกลม (`Circle`) และเส้น (`Polyline`) ก็เขียนได้แบบเดียวกัน ความยาวให้ใส่หน่วยแบบ `2.dp`

```mapconductor show-code
MapLibreMapView {
    cameraPosition = MapCameraPosition(position = (35.6812, 139.7671), zoom = 14)
    mapDesign = MapLibreDesign.OsmBrightJa

    Circle {
        center = (35.6812, 139.7671)
        radiusMeters = 500
        fillColor = "#e6001222"
        strokeColor = "#e60012"
        strokeWidth = 2.dp
    }

    Polyline {
        points = [(35.6812, 139.7671), (35.6717, 139.7650), (35.6654, 139.7707)]
        strokeColor = Color.Blue
        strokeWidth = 4.dp
    }

    Marker {
        position = (35.6812, 139.7671)
        icon = DefaultMarkerIcon(fillColor = "#e60012", label = "ส")
    }
}
```

วิธีเขียนทั้งหมดดูได้จากตัวอย่างต่าง ๆ ทางซ้าย และ [MAP_DSL.md](https://github.com/MapConductor/astro-sdk/blob/main/MAP_DSL.md)
