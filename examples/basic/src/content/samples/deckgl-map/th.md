---
title: deck.gl
description: เปลี่ยนผู้ให้บริการแผนที่เป็น deck.gl เปลี่ยนแค่ชื่อมุมมองแผนที่และดีไซน์ ส่วนเนื้อหาข้างในเขียนเหมือนเดิม
category: provider
order: 12
---

ติดตั้ง `@mapconductor/astro-for-deckgl` แล้วจะใช้ `DeckGLMapView` ได้ หมุด บับเบิล และสิ่งอื่น ๆ ในแผนที่เขียนแบบเดียวกับ MapLibre

```sh
npm install @mapconductor/astro-for-deckgl
```

ไม่ต้องใช้ API key

```mapconductor show-code
DeckGLMapView {
    cameraPosition = MapCameraPosition(position = (35.6812, 139.7671), zoom = 14)
    mapDesign = DeckGLDesign.Standard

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
            content { **สถานีโตเกียว** }
        }
    }
}
```
