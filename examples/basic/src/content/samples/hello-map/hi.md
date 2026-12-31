---
title: पहला मैप
description: Markdown के कोड ब्लॉक में मैप लिखें। मैप, मार्कर और बबल — इसी क्रम में 4 चरणों में बनाते हैं।
category: start
order: 1
---

MapConductor for Astro में, Markdown के अंदर ```` ```mapconductor ```` कोड ब्लॉक लिखने पर वह जगह मैप बन जाती है।
हर चरण के मैप के नीचे वह कोड ब्लॉक दिया गया है जिससे वह मैप लिखा गया है।
JavaScript लिखने की ज़रूरत नहीं है। एलिमेंट और प्रॉपर्टी के नाम MapConductor के दूसरे संस्करणों (Android, iOS, React) जैसे ही हैं, इसलिए सीखा हुआ तरीका वैसे ही इस्तेमाल कर सकते हैं।

## 0. तैयारी

Astro प्रोजेक्ट में MapConductor का मुख्य पैकेज (`@mapconductor/astro-sdk`) और मैप प्रोवाइडर (MapLibre के लिए
`@mapconductor/astro-for-maplibre`) इंस्टॉल करें। मैप लाइब्रेरी (`maplibre-gl`) प्रोवाइडर के साथ ही इंस्टॉल हो जाती है।

```sh
npm install @mapconductor/astro-sdk @mapconductor/astro-for-maplibre
```

`astro.config.mjs` में integration की 1 पंक्ति जोड़ें। इससे ```` ```mapconductor ```` कोड ब्लॉक मैप बन जाते हैं।
इंस्टॉल किए गए प्रोवाइडर और एक्सटेंशन पैकेज अपने-आप मिल जाते हैं, इसलिए और कुछ जोड़ने की ज़रूरत नहीं है।

```js
import { defineConfig } from 'astro/config';
import mapconductor from '@mapconductor/astro-sdk/integration';

export default defineConfig({
  integrations: [mapconductor()],
});
```

GeoJSON या क्लस्टरिंग जैसे एक्सटेंशन, ज़रूरत पड़ने पर `@mapconductor/astro-geojson` की तरह जोड़ें (हर उदाहरण के पेज पर लिखा है)।

## 1. मैप रखें

मैप व्यू का नाम (`MapLibreMapView`) लिखें, और शुरुआती कैमरा स्थिति और डिज़ाइन तय करें। निर्देशांक `(अक्षांश, देशांतर)` होते हैं।

```mapconductor show-code
MapLibreMapView {
    cameraPosition = MapCameraPosition(position = (35.6812, 139.7671), zoom = 14)
    mapDesign = MapLibreDesign.OsmBrightJa
}
```

## 2. मार्कर रखें

मैप के ब्लॉक के अंदर `Marker` लिखें। `icon` से पिन का रंग और अक्षर बदल सकते हैं।

```mapconductor show-code
MapLibreMapView {
    cameraPosition = MapCameraPosition(position = (35.6812, 139.7671), zoom = 14)
    mapDesign = MapLibreDesign.OsmBrightJa

    Marker {
        id = "tokyo-station"
        position = (35.6812, 139.7671)
        icon = DefaultMarkerIcon(fillColor = "#e60012", label = "स")
    }
}
```

## 3. क्लिक करने पर बबल दिखाएँ

`var` वह मान है जिसे मैप याद रखता है (यहाँ: कौन-सा मार्कर चुना गया है)।
मार्कर के `onClick` में `var` बदलने पर मैप फिर से बनता है और बबल दिखता है। मैप की किसी और जगह क्लिक करने पर वह गायब हो जाता है।
बबल की सामग्री Markdown में लिखी जाती है।

```mapconductor show-code
MapLibreMapView {
    cameraPosition = MapCameraPosition(position = (35.6812, 139.7671), zoom = 14)
    mapDesign = MapLibreDesign.OsmBrightJa

    var selected = null

    Marker {
        id = "tokyo-station"
        position = (35.6812, 139.7671)
        icon = DefaultMarkerIcon(fillColor = "#e60012", label = "स")
        onClick { marker -> selected = marker }
    }

    onMapClick { selected = null }

    if (selected != null) {
        InfoBubble {
            marker = selected
            content {
                **टोक्यो स्टेशन**

                1914 में खुली लाल ईंटों की स्टेशन इमारत।
            }
        }
    }
}
```

## 4. आकृतियाँ जोड़ें

वृत्त (`Circle`) और रेखा (`Polyline`) भी इसी तरह लिखे जाते हैं। लंबाई के साथ इकाई लगाएँ, जैसे `2.dp`।

```mapconductor show-code
MapLibreMapView {
    cameraPosition = MapCameraPosition(position = (35.6812, 139.7671), zoom = 14)
    mapDesign = MapLibreDesign.OsmBrightJa

    Circle {
        center = (35.6812, 139.7671)
        radiusMeters = 500
        fillColor = "#e6001222"
        strokeColor = "#e60012"
        strokeWidth = 2.dp
    }

    Polyline {
        points = [(35.6812, 139.7671), (35.6717, 139.7650), (35.6654, 139.7707)]
        strokeColor = Color.Blue
        strokeWidth = 4.dp
    }

    Marker {
        position = (35.6812, 139.7671)
        icon = DefaultMarkerIcon(fillColor = "#e60012", label = "स")
    }
}
```

लिखने का पूरा तरीका बाईं ओर के उदाहरणों और [MAP_DSL.md](https://github.com/MapConductor/astro-sdk/blob/main/MAP_DSL.md) में है।
