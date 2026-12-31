---
title: रास्टर लेयर
description: Geospatial Information Authority of Japan (GSI) की मैप टाइलें मैप पर जोड़ता है और attribution दिखाता है।
category: layer
order: 1
---

`RasterLayer` के `source` में टाइल URL का टेम्पलेट (`{z}/{x}/{y}`) लिखें।
`attributionRules` में लिखे स्रोत मैप के नीचे दाईं ओर attribution में दिखते हैं। टेक्स्ट एक लाइन का Markdown है, और इसमें लिंक इस्तेमाल किए जा सकते हैं।

```mapconductor show-code
MapLibreMapView {
    cameraPosition = MapCameraPosition(position = (35.3606, 138.7274), zoom = 11)

    RasterLayer {
        source = RasterLayerSource.UrlTemplate(
            template = "https://cyberjapandata.gsi.go.jp/xyz/std/{z}/{x}/{y}.png",
            tileSize = 256,
            maxZoom = 18,
            attributionRules = [
                AttributionRule(attribution = "स्रोत: [Geospatial Information Authority of Japan (GSI)](https://maps.gsi.go.jp/development/ichiran.html)"),
            ],
        )
        opacity = 0.8
    }
}
```

`opacity` से नीचे का मैप झलकने देते हैं। यहाँ इसे 0.8 रखा गया है।
