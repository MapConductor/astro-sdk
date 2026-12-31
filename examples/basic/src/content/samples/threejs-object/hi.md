---
title: three.js की 3D वस्तु जोड़ें
description: मैप DSL में लिखा जाता है, और three.js की 3D वस्तु पेज की स्क्रिप्ट से टोक्यो स्टेशन के निर्देशांक पर रखी जाती है।
category: script
order: 1
---

जो DSL में नहीं लिखा जा सकता, उसे पेज की स्क्रिप्ट के साथ मिलाएँ। मैप का `id` तय कर देने पर, स्क्रिप्ट से
`getMapView("threejs-map")` द्वारा वह मैप लिया जा सकता है।

यहाँ मैप DSL में लिखा गया है, और घूमती हुई 3D वस्तु ([three.js](https://threejs.org/)) स्क्रिप्ट से टोक्यो स्टेशन के निर्देशांक पर रखी गई है।
मैप को हिलाने या ज़ूम करने पर भी 3D वस्तु टोक्यो स्टेशन के साथ बनी रहती है।

```mapconductor show-code
MapLibreMapView {
    id = "threejs-map"
    cameraPosition = MapCameraPosition(position = (35.6812, 139.7671), zoom = 16, tilt = 45)
    mapDesign = MapLibreDesign.OsmBrightJa
}
```

स्क्रिप्ट (`script.ts`):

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

`threeMapObject.ts` three.js की स्क्रीन को मैप के ऊपर रखता है, और मैप के निर्देशांक से स्क्रीन पर जगह निकालकर 3D वस्तु रखता है।
