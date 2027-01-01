---
title: GeoJSON की बुनियादी बातें
description: डॉक्यूमेंट के बगल में रखी GeoJSON फ़ाइल लोड करके छेद वाला पॉलीगॉन बनाता है।
category: extension
order: 1
---

`@mapconductor/astro-geojson` इंस्टॉल करने पर `GeoJSONLayer` इस्तेमाल कर सकते हैं। astro.config में कुछ भी जोड़ने की ज़रूरत नहीं है।
`source` में GeoJSON फ़ाइल लिखें। relative path इस डॉक्यूमेंट की जगह से resolve होता है।
यहाँ दुबई का एक पॉलीगॉन (`./dubai.geojson`) बनाया गया है, जिसमें 2 छेद हैं।

```sh
npm install @mapconductor/astro-geojson
```

```mapconductor show-code
// MapLibre का मैप व्यू
MapLibreMapView {
    // शुरुआती कैमरा: केंद्र का (अक्षांश, देशांतर) और zoom (जितना बड़ा, उतना पास)
    // यहाँ दुबई
    cameraPosition = MapCameraPosition(position = (25.255377, 55.3089185), zoom = 13)

    // GeoJSON फ़ाइल पढ़कर बनाने वाली लेयर (astro-geojson)
    GeoJSONLayer {
        source = "./dubai.geojson"  // GeoJSON फ़ाइल। relative path इस दस्तावेज़ से
        // सतह का भराव। "#RRGGBBAA" के आख़िरी 2 अंक अपारदर्शिता हैं
        // (7f लगभग आधा पारदर्शी)
        fillColor = "#3bb2d07f"
        strokeColor = "#1d7082"  // किनारे की रेखा का रंग
        strokeWidth = 2  // किनारे की रेखा की मोटाई (स्क्रीन पर px)
    }
}
```

रंग `"#rrggbbaa"` के आख़िरी 2 अंक opacity हैं (`7f` लगभग आधा पारदर्शी है)।
