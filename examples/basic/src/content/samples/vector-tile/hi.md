---
title: वेक्टर टाइल
description: MapLibre की स्टाइल (style.json) से वेक्टर टाइलें बनाता है। डेटा सीधे PMTiles फ़ाइल से पढ़ा जाता है।
category: extension
order: 8
---

`VectorTileLayer`, MapLibre की स्टाइल (`style.json`) के हिसाब से मैप के ऊपर वेक्टर टाइलें बनाता है।
स्टाइल इस डॉक्यूमेंट के बगल में रखी फ़ाइल (`florence.style.json`) है, और रंग व लाइन की मोटाई वहीं तय होती है।

```sh
npm install @mapconductor/astro-vectortile
```

डेटा Protomaps द्वारा प्रकाशित फ़्लोरेंस का मैप (PMTiles) है, और स्टाइल के अंदर `pmtiles://` के बाद उसकी जगह लिखी गई है। टाइल सर्वर की ज़रूरत नहीं है।

```mapconductor show-code
// MapLibre का मैप व्यू
MapLibreMapView {
    // शुरुआती कैमरा: केंद्र का (अक्षांश, देशांतर) और zoom (जितना बड़ा, उतना पास)
    // यहाँ फ़्लोरेंस
    cameraPosition = MapCameraPosition(position = (43.7696, 11.2558), zoom = 14)

    // वेक्टर टाइलें बनाने वाली लेयर (astro-vectortile)
    VectorTileLayer {
        // MapLibre की स्टाइल (style.json)। इस दस्तावेज़ के बगल वाली फ़ाइल
        // डेटा की जगह, रंग और रेखा की मोटाई, सब इसी फ़ाइल में तय होते हैं
        style = "./florence.style.json"
    }
}
```

स्टाइल में `sources` इस तरह लिखा गया है।

```json
"sources": {
  "protomaps": {
    "type": "vector",
    "url": "pmtiles://https://pmtiles.io/protomaps(vector)ODbL_firenze.pmtiles"
  }
}
```

डेटा: © OpenStreetMap contributors (Protomaps)।
