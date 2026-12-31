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
MapLibreMapView {
    id = "threejs-map"
    cameraPosition = MapCameraPosition(position = (35.6812, 139.7671), zoom = 16, tilt = 45)
    mapDesign = MapLibreDesign.OsmBrightJa
}
```

script (`script.ts`):

```ts
import { createGeoPoint } from '@mapconductor/js-sdk-core';
import { getMapView } from '@mapconductor/astro-sdk/client';
import { mountThreeMapObject } from './threeMapObject';

const TOKYO_STATION = createGeoPoint({ latitude: 35.6812, longitude: 139.7671 });

async function start() {
  const map = getMapView('threejs-map');
  await customElements.whenDefined(map.localName);
  await map.loaded;
  mountThreeMapObject(map.state, TOKYO_STATION);
}
void start();
```

`threeMapObject.ts`, three.js की स्क्रीन को मैप के ऊपर रखता है, और मैप के निर्देशांक से स्क्रीन पर पोज़िशन निकालकर 3D ऑब्जेक्ट रखता है।
