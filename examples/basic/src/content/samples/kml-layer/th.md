---
title: KML
description: แผนที่เดินเล่นย่านฮิงาชิยามะ เกียวโต วาดโดยใช้โฟลเดอร์ สไตล์ และข้อมูลแอตทริบิวต์ในไฟล์ KML ตามที่เป็น
category: extension
order: 3
---

ติดตั้ง `@mapconductor/astro-kml` แล้วจะใช้ `KMLLayer` ได้ วิธีเขียนเหมือนกับ `GeoJSONLayer`

```sh
npm install @mapconductor/astro-kml
```

KML ของแผนที่นี้ (`higashiyama.kml`) มีวัดและศาลเจ้า เส้นทางเดินเล่น สวนสาธารณะ และจุดชมวิวของย่านฮิงาชิยามะ เกียวโต (ตำแหน่งและรูปทรงเป็นค่าโดยประมาณ)
สีและความหนาของเส้นใช้สไตล์ที่เขียนไว้ใน KML ตามที่เป็น

- ใช้ `<Folder>` แบ่งเป็น "วัดและศาลเจ้า" "เส้นทางเดินเล่น" "สวนสาธารณะ" และ "จุดชมวิว"
- ใช้ `<Style>` และ `<StyleMap>` ระบายสีบริเวณวัด เส้นทางเดินเล่น และจุดชมวิวแยกตามประเภท
- บริเวณวัดคิโยมิซุเดระประกอบด้วย 2 พื้นที่ที่แยกกัน แต่รวมเป็นฟีเจอร์เดียว (`<MultiGeometry>`) กดที่ส่วนไหนก็เป็นวัดคิโยมิซุเดระ
- สวนมารุยามะทำส่วนที่เป็นสระน้ำเป็นรู (`<innerBoundaryIs>`) กดที่สระน้ำจะไม่นับเป็นสวน
- ทุกฟีเจอร์มีประเภท (`kind`) และคำอธิบาย (`note`) ใน `<ExtendedData>`
- KML ไม่มีกลไกเก็บชื่อหรือคำอธิบายแยกตามภาษา จึงเก็บภาษาอังกฤษไว้ในรายการอื่นของ `<ExtendedData>` (`name_en` / `kind_en` / `note_en`)
  รูปทรงยังคงอยู่ในไฟล์เดียว และหน้าที่ไม่ใช่ภาษาญี่ปุ่น (รวมถึงหน้านี้) จะอ่านแบบ `{{ place.name_en }}`

กดที่ฟีเจอร์แล้วบับเบิลจะแสดงชื่อและแอตทริบิวต์ของฟีเจอร์นั้น
ใส่ `feature.properties` (`<name>` และ `<ExtendedData>` ของ KML) ของฟีเจอร์ที่ถูกกดไว้ใน `var` แล้วอ่านในบับเบิลแบบ `{{ place.name_en }}`
ไม่ต้องเขียนบับเบิลแยกสำหรับแต่ละฟีเจอร์

```mapconductor show-code
MapLibreMapView {
    cameraPosition = MapCameraPosition(position = (34.9990, 135.7820), zoom = 15)
    mapDesign = MapLibreDesign.OsmBrightJa

    var clickedAt = null
    var place = null

    ResetButton {}

    KMLLayer {
        source = "./higashiyama.kml"
        onClick { feature, position ->
            clickedAt = position
            place = feature.properties
        }
    }

    onMapClick { clickedAt = null }

    if (clickedAt != null) {
        InfoBubble {
            position = clickedAt
            content {
                **{{ place.name_en }}** ({{ place.kind_en }})

                {{ place.note_en }}
            }
        }
    }
}
```
