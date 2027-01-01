---
title: रास्टर लेयर
description: Geospatial Information Authority of Japan (GSI) की मैप टाइलें मैप पर जोड़ता है और attribution दिखाता है।
category: layer
order: 1
---

`RasterLayer` के `source` में टाइल URL का टेम्पलेट (`{z}/{x}/{y}`) लिखें।
`attributionRules` में लिखे स्रोत मैप के नीचे दाईं ओर attribution में दिखते हैं। टेक्स्ट एक लाइन का Markdown है, और इसमें लिंक इस्तेमाल किए जा सकते हैं।

```mapconductor show-code
// MapLibre का मैप व्यू
MapLibreMapView {
    // शुरुआती कैमरा: केंद्र का (अक्षांश, देशांतर) और zoom (जितना बड़ा, उतना पास)
    // यहाँ माउंट फ़ूजी के आसपास
    cameraPosition = MapCameraPosition(position = (35.3606, 138.7274), zoom = 11)

    // रास्टर लेयर: इमेज टाइलें मैप के ऊपर रखें
    RasterLayer {
        // टाइलों का स्रोत। UrlTemplate यानी URL के साँचे से बताना
        source = RasterLayerSource.UrlTemplate(
            // {z} ज़ूम, {x} व {y} टाइल का कॉलम और पंक्ति। मैप दिखाते समय इन्हें भरता है
            // यहाँ Geospatial Information Authority of Japan (GSI) का मानक मैप
            template = "https://cyberjapandata.gsi.go.jp/xyz/std/{z}/{x}/{y}.png",
            tileSize = 256,  // भेजी जाने वाली टाइल इमेज की एक भुजा (px)
            maxZoom = 18,  // टाइलें ज़ूम 18 तक ही हैं
            // एट्रिब्यूशन (स्रोत)। मैप के नीचे दाईं ओर दिखता है। टेक्स्ट एक लाइन का Markdown,
            // [टेक्स्ट](URL) लिंक बनता है
            attributionRules = [
                AttributionRule(attribution = "स्रोत: [Geospatial Information Authority of Japan (GSI)](https://maps.gsi.go.jp/development/ichiran.html)"),
            ],
        )
        opacity = 0.8  // अपारदर्शिता। 0 पारदर्शी, 1 अपारदर्शी। 0.8 पर नीचे का मैप थोड़ा दिखता है
    }
}
```

`opacity` से नीचे का मैप झलकने देते हैं। यहाँ इसे 0.8 रखा गया है।
