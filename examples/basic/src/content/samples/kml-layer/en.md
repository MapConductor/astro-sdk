---
title: KML
description: A walking map of Higashiyama, Kyoto. Drawn using the KML file's folders, styles and attribute data as they are.
category: extension
order: 3
---

Install `@mapconductor/astro-kml` to use `KMLLayer`. It is written the same way as `GeoJSONLayer`.

```sh
npm install @mapconductor/astro-kml
```

This map's KML (`higashiyama.kml`) holds temples and shrines, walking routes, a park and sights in Higashiyama, Kyoto (positions and shapes are approximate).
Colors and line widths come from the styles written in the KML.

- `<Folder>` splits them into temples and shrines, walking routes, parks and sights.
- `<Style>` and `<StyleMap>` color the grounds, walking routes and sights by kind.
- Kiyomizu-dera's grounds are two separate areas kept in one feature (`<MultiGeometry>`). Click either one and you get Kiyomizu-dera.
- Maruyama Park has its pond as a hole (`<innerBoundaryIs>`). Clicking the pond is not clicking the park.
- Every feature has a kind (`kind`) and a note (`note`) in `<ExtendedData>`.
- KML has no way to hold names and descriptions per language, so the English is in other `<ExtendedData>` items (`name_en` / `kind_en` / `note_en`).
  The shapes stay in one file, and the pages other than the Japanese one (this one too) read them as `{{ place.name_en }}` and so on.

Click a feature to show its name and attributes in a bubble.
The clicked feature's `feature.properties` (the KML's `<name>` and `<ExtendedData>`) go into a `var`, and the bubble reads them as `{{ place.name_en }}` and so on.
You don't need to write a bubble for each feature.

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
