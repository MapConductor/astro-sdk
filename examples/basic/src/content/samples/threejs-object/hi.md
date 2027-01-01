---
title: three.js का 3D ऑब्जेक्ट जोड़ना
description: मैप DSL में लिखा गया है, और three.js का 3D ऑब्जेक्ट पेज की script से टोक्यो स्टेशन के निर्देशांक पर रखा गया है।
category: script
order: 1
---

जो चीज़ें DSL में नहीं लिखी जा सकतीं, उनके लिए पेज की script को साथ में इस्तेमाल करें। मैप का `id` तय कर देने पर script से
`getMapView("threejs-map")` के ज़रिए वह मैप मिल जाता है।

यहाँ मैप DSL में लिखा गया है, और घूमता हुआ 3D ऑब्जेक्ट ([three.js](https://threejs.org/)) script से टोक्यो स्टेशन के निर्देशांक पर रखा गया है।
मैप को खिसकाने या ज़ूम करने पर भी 3D ऑब्जेक्ट टोक्यो स्टेशन पर ही बना रहता है।

```mapconductor show-code
// MapLibre का मैप व्यू। 3D वस्तु इस पेज की स्क्रिप्ट ऊपर रखती है
MapLibreMapView {
    id = "threejs-map"  // स्क्रिप्ट getMapView में इसी नाम से बताती है
    // शुरुआती कैमरा: केंद्र का (अक्षांश, देशांतर), zoom (जितना बड़ा, उतना पास),
    // tilt यानी ठीक ऊपर से कितने डिग्री झुकाकर देखें (45 पर तिरछे नीचे देखते हैं)
    cameraPosition = MapCameraPosition(position = (35.6812, 139.7671), zoom = 16, tilt = 45)
    // जापानी में स्थान-नामों वाला चमकीला मैप
    mapDesign = MapLibreDesign.OsmBrightJa
}
```

script (`script.ts`):

```ts
// निर्देशांक (GeoPoint) बनाने वाला फ़ंक्शन
import { createGeoPoint } from '@mapconductor/js-sdk-core';
// दस्तावेज़ के मैप व्यू को id से लेने वाला फ़ंक्शन
import { getMapView } from '@mapconductor/astro-sdk/client';
// three.js की 3D वस्तु को मैप पर रखता है (उसी फ़ोल्डर की फ़ाइल)
import { mountThreeMapObject } from './threeMapObject';

// वस्तु रखने की जगह। स्क्रिप्ट में अक्षांश/देशांतर नाम से लिखते हैं
const TOKYO_STATION = createGeoPoint({ latitude: 35.6812, longitude: 139.7671 });

async function start() {
  // DSL में id = "threejs-map" लिखा मैप व्यू
  const map = getMapView('threejs-map');
  // मैप व्यू एलिमेंट के तैयार होने तक इंतज़ार करें
  await customElements.whenDefined(map.localName);
  // मैप लोड होने तक इंतज़ार करें
  await map.loaded;
  // मैप की स्थिति (map.state) और जगह देकर वस्तु रखें
  mountThreeMapObject(map.state, TOKYO_STATION);
}
void start();
```

`threeMapObject.ts`, three.js की स्क्रीन को मैप के ऊपर रखता है, और मैप के निर्देशांक से स्क्रीन पर पोज़िशन निकालकर 3D ऑब्जेक्ट रखता है।
