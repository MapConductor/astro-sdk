---
title: आपका पहला मैप
description: Markdown के code block में मैप लिखें। मैप, मार्कर और बबल के क्रम में 4 चरणों में बनाते हैं।
category: start
order: 1
---

MapConductor for Astro में, Markdown के अंदर ```` ```mapconductor ```` code block लिखने पर वह जगह मैप बन जाती है।
हर चरण के मैप के नीचे वह code block दिया गया है जिससे वह मैप लिखा गया है।
JavaScript लिखने की ज़रूरत नहीं है। elements और properties के नाम MapConductor के दूसरे वर्ज़न (Android, iOS, React) जैसे ही हैं, इसलिए सीखा हुआ तरीका वैसे ही काम आता है।

## 0. तैयारी

Astro प्रोजेक्ट में MapConductor का मुख्य पैकेज (`@mapconductor/astro-sdk`) और मैप प्रोवाइडर (MapLibre के लिए
`@mapconductor/astro-for-maplibre`) इंस्टॉल करें। मैप लाइब्रेरी (`maplibre-gl`) प्रोवाइडर के साथ ही इंस्टॉल हो जाती है।

```sh
npm install @mapconductor/astro-sdk @mapconductor/astro-for-maplibre
```

`astro.config.mjs` में integration की 1 लाइन जोड़ें। इससे ```` ```mapconductor ```` code block मैप बन जाते हैं।
इंस्टॉल किए गए प्रोवाइडर और extension पैकेज अपने-आप मिल जाते हैं, इसलिए और कुछ जोड़ने की ज़रूरत नहीं है।

```js
import { defineConfig } from 'astro/config';
// MapConductor का integration (mapconductor कोड ब्लॉक को मैप बनाने वाला तंत्र)
import mapconductor from '@mapconductor/astro-sdk/integration';

export default defineConfig({
  // बस यहाँ एक लाइन जोड़ें। इंस्टॉल किए प्रोवाइडर और एक्सटेंशन अपने-आप मिलते हैं
  integrations: [mapconductor()],
});
```

GeoJSON या clustering जैसे extension ज़रूरत पड़ने पर `@mapconductor/astro-geojson` की तरह जोड़ें (हर सैंपल के पेज पर लिखा है)।

## 1. मैप रखना

मैप व्यू का नाम (`MapLibreMapView`) लिखें, और शुरुआती कैमरा पोज़िशन और डिज़ाइन तय करें। निर्देशांक `(अक्षांश, देशांतर)` के रूप में होते हैं।

```mapconductor show-code
// मैप व्यू। नाम से प्रोवाइडर (मैप बनाने वाली लाइब्रेरी) तय होता है
// यहाँ MapLibre। { } के अंदर इस मैप की सेटिंग और उस पर रखी चीज़ें लिखें
MapLibreMapView {
    // पहले दिखने वाली जगह और ज़ूम (कैमरे की शुरुआती स्थिति)
    // position मैप का केंद्र (अक्षांश, देशांतर)। उत्तर/पूर्व धनात्मक,
    // दक्षिण/पश्चिम ऋणात्मक
    // zoom 0 पर पूरी दुनिया, हर 1 बढ़ने पर 2 गुना पास
    // यहाँ टोक्यो स्टेशन केंद्र में, शहर का नज़ारा दिखाने वाला 14
    cameraPosition = MapCameraPosition(position = (35.6812, 139.7671), zoom = 14)
    // मैप का डिज़ाइन (रूप)। OsmBrightJa जापानी स्थान-नामों वाला चमकीला मैप है
    mapDesign = MapLibreDesign.OsmBrightJa
}
```

## 2. मार्कर रखना

मैप के block के अंदर `Marker` लिखें। `icon` से पिन का रंग और अक्षर बदल सकते हैं।

```mapconductor show-code
// MapLibre का मैप व्यू
MapLibreMapView {
    // शुरुआती कैमरा: केंद्र का (अक्षांश, देशांतर) और zoom (जितना बड़ा, उतना पास)
    cameraPosition = MapCameraPosition(position = (35.6812, 139.7671), zoom = 14)
    // मैप का डिज़ाइन (जापानी स्थान-नामों वाला चमकीला मैप)
    mapDesign = MapLibreDesign.OsmBrightJa

    // मैप व्यू के अंदर मार्कर (पिन) रखें
    Marker {
        id = "tokyo-station"  // मार्कर का नाम (कहीं और से इसे नाम लेकर बताने में काम आता है)
        position = (35.6812, 139.7671)  // रखने की जगह (अक्षांश, देशांतर)
        // पिन का रूप। DefaultMarkerIcon मानक पिन है
        // fillColor भराव का रंग ("#RRGGBB" हेक्स), label पिन के अंदर का अक्षर
        icon = DefaultMarkerIcon(fillColor = "#e60012", label = "स")
    }
}
```

## 3. क्लिक करने पर बबल दिखाना

`var` वह वैल्यू है जिसे मैप याद रखता है (यहाँ, कौन-सा मार्कर चुना गया है)।
मार्कर के `onClick` में `var` बदलने पर मैप दोबारा बनता है और बबल दिखता है। मैप पर कहीं और क्लिक करने पर बबल बंद हो जाता है।
बबल का content Markdown में लिखा जाता है।

```mapconductor show-code
// MapLibre का मैप व्यू
MapLibreMapView {
    // शुरुआती कैमरा: केंद्र का (अक्षांश, देशांतर) और zoom (जितना बड़ा, उतना पास)
    cameraPosition = MapCameraPosition(position = (35.6812, 139.7671), zoom = 14)
    // मैप का डिज़ाइन (जापानी स्थान-नामों वाला चमकीला मैप)
    mapDesign = MapLibreDesign.OsmBrightJa

    // var वह मान (वेरिएबल) है जिसे मैप याद रखता है। यहाँ: चुना गया मार्कर
    // शुरू में null (कुछ नहीं चुना)। मान बदलते ही मैप फिर से बनता है
    var selected = null

    // टोक्यो स्टेशन का मार्कर
    Marker {
        id = "tokyo-station"  // मार्कर का नाम
        position = (35.6812, 139.7671)  // रखने की जगह (अक्षांश, देशांतर)
        // लाल मानक पिन पर "स" अक्षर
        icon = DefaultMarkerIcon(fillColor = "#e60012", label = "स")
        // मार्कर दबाने पर क्या हो
        // दबाया गया मार्कर marker में मिलता है, उसे selected में रखें
        onClick { marker -> selected = marker }
    }

    // मैप पर मार्कर के अलावा कहीं और दबाने पर क्या हो
    // selected फिर से null → नीचे का if सही नहीं रहता, बबल हट जाता है
    onMapClick { selected = null }

    // if के अंदर की चीज़ें तभी तक मैप पर रहती हैं, जब तक शर्त सही है
    // != यानी "बराबर नहीं"। selected null न हो तो बबल दिखाएँ
    if (selected != null) {
        // बबल (मार्कर या जगह से जुड़कर टेक्स्ट दिखाने वाला बॉक्स)
        InfoBubble {
            marker = selected  // किस मार्कर से जोड़ना है
            // बबल की सामग्री। { } के अंदर Markdown में लिखें (**…** बोल्ड)
            // इसके अंदर का सब कुछ वैसे ही दिखता है, इसलिए यहाँ टिप्पणी नहीं लिख सकते
            content {
                **टोक्यो स्टेशन**

                1914 में खुला लाल ईंटों वाला स्टेशन भवन।
            }
        }
    }
}
```

## 4. आकृतियाँ जोड़ना

वृत्त (`Circle`) और लाइन (`Polyline`) भी इसी तरह लिखे जाते हैं। लंबाई के साथ `2.dp` की तरह यूनिट लगाएँ।

```mapconductor show-code
// MapLibre का मैप व्यू
MapLibreMapView {
    // शुरुआती कैमरा: केंद्र का (अक्षांश, देशांतर) और zoom (जितना बड़ा, उतना पास)
    cameraPosition = MapCameraPosition(position = (35.6812, 139.7671), zoom = 14)
    // मैप का डिज़ाइन (जापानी स्थान-नामों वाला चमकीला मैप)
    mapDesign = MapLibreDesign.OsmBrightJa

    // वृत्त। केंद्र और त्रिज्या से तय होता है
    Circle {
        center = (35.6812, 139.7671)  // केंद्र (अक्षांश, देशांतर)
        radiusMeters = 500  // त्रिज्या (m)। ज़मीन पर असली लंबाई
        // भराव का रंग। "#RRGGBBAA" के आख़िरी 2 अंक अपारदर्शिता हैं
        // (00 पारदर्शी, ff अपारदर्शी। 22 काफ़ी हल्का)
        fillColor = "#e6001222"
        strokeColor = "#e60012"  // किनारे की रेखा का रंग
        strokeWidth = 2.dp  // किनारे की रेखा की मोटाई। dp स्क्रीन पर लंबाई की इकाई है
    }

    // पॉलीलाइन। points के बिंदुओं को क्रम से जोड़ती है
    Polyline {
        // [ ] बिंदुओं की सूची है। हर बिंदु (अक्षांश, देशांतर) है
        // टोक्यो स्टेशन से दक्षिण की ओर 3 बिंदु
        points = [(35.6812, 139.7671), (35.6717, 139.7650), (35.6654, 139.7707)]
        strokeColor = Color.Blue  // रेखा का रंग। Color.Blue जैसे नाम वाले रंग भी चलते हैं
        strokeWidth = 4.dp  // रेखा की मोटाई (dp)
    }

    // मार्कर भी इसी मैप पर रख सकते हैं। id छोड़ने पर अपने-आप मिलता है
    Marker {
        position = (35.6812, 139.7671)  // रखने की जगह (अक्षांश, देशांतर)
        icon = DefaultMarkerIcon(fillColor = "#e60012", label = "स")  // लाल मानक पिन
    }
}
```

लिखने का पूरा तरीका बाईं ओर के सैंपल और [MAP_DSL.md](https://github.com/MapConductor/astro-sdk/blob/main/MAP_DSL.md) में है।
