---
title: PMTiles की इमेज टाइलें
description: एक ही फ़ाइल में रखी गई टाइलों (PMTiles) को सीधे सर्वर से पढ़कर दिखाता है।
category: extension
order: 4
---

`@mapconductor/astro-pmtiles` इंस्टॉल करने पर `PMTilesRasterLayer` इस्तेमाल कर सकते हैं।
`url` में PMTiles फ़ाइल (`http(s)://` URL या इस डॉक्यूमेंट से relative path) लिखें।
टाइल सर्वर सेट अप किए बिना, सिर्फ़ फ़ाइल रखकर उसे मैप पर जोड़ा जा सकता है।

```sh
npm install @mapconductor/astro-pmtiles
```

```mapconductor show-code
// MapLibre का मैप व्यू
MapLibreMapView {
    // शुरुआती कैमरा: केंद्र का (अक्षांश, देशांतर) और zoom (जितना बड़ा, उतना पास)
    // यहाँ माउंट व्हिटनी
    cameraPosition = MapCameraPosition(position = (36.5785, -118.2923), zoom = 13)

    // PMTiles (टाइलों को एक फ़ाइल में समेटने वाला फ़ॉर्मैट) की इमेज टाइलें ऊपर रखें
    // (astro-pmtiles)। फ़ाइल का सिर्फ़ ज़रूरी हिस्सा पढ़ा जाता है
    PMTilesRasterLayer {
        // PMTiles फ़ाइल। https:// URL या इस दस्तावेज़ से relative path
        url = "https://pmtiles.io/usgs-mt-whitney-8-15-webp-512.pmtiles"
        // एट्रिब्यूशन (स्रोत)। मैप के नीचे दाईं ओर दिखता है। एक लाइन का Markdown
        attribution = "[USGS](https://www.usgs.gov/)"
    }
}
```

यह माउंट व्हिटनी (कैलिफ़ोर्निया) का USGS का टोपोग्राफ़िक मैप है।
