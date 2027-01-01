---
title: KML
description: क्योटो के हिगाशियामा का पैदल घूमने का मैप। KML फ़ाइल के फ़ोल्डर, स्टाइल और attribute डेटा को जैसा है वैसा इस्तेमाल करके बनाया गया है।
category: extension
order: 3
---

`@mapconductor/astro-kml` इंस्टॉल करने पर `KMLLayer` इस्तेमाल कर सकते हैं। इसे लिखने का तरीका `GeoJSONLayer` जैसा ही है।

```sh
npm install @mapconductor/astro-kml
```

इस मैप की KML (`higashiyama.kml`) में क्योटो के हिगाशियामा के मंदिर-तीर्थ, पैदल रास्ते, पार्क और देखने लायक जगहें हैं (जगहें और आकार अनुमानित हैं)।
रंग और लाइन की मोटाई KML में लिखी स्टाइल से ही ली जाती है।

- `<Folder>` से इन्हें "मंदिर-तीर्थ", "पैदल रास्ते", "पार्क" और "देखने लायक जगहें" में बाँटा गया है।
- `<Style>` और `<StyleMap>` से परिसर, पैदल रास्ते और देखने लायक जगहों को उनके प्रकार के हिसाब से अलग-अलग रंग दिए गए हैं।
- कियोमिज़ु-देरा के परिसर के दो अलग-अलग हिस्सों को एक ही फ़ीचर (`<MultiGeometry>`) बनाया गया है। किसी पर भी क्लिक करें, वह कियोमिज़ु-देरा ही है।
- मारुयामा पार्क में तालाब वाले हिस्से को छेद (`<innerBoundaryIs>`) बनाया गया है। तालाब पर क्लिक करने पर पार्क नहीं चुना जाता।
- हर फ़ीचर में `<ExtendedData>` के ज़रिए प्रकार (`kind`) और विवरण (`note`) रखा गया है।
- KML में नाम और विवरण को हर भाषा के लिए अलग रखने की व्यवस्था नहीं है। इसलिए अंग्रेज़ी को `<ExtendedData>` के अलग items (`name_en` / `kind_en` / `note_en`) में रखा गया है।
  आकार एक ही फ़ाइल में रहते हैं, और जापानी के अलावा बाकी पेजों पर (यह पेज भी) इन्हें `{{ place.name_en }}` की तरह पढ़ा जाता है।

फ़ीचर पर क्लिक करने पर उसका नाम और attributes बबल में दिखते हैं।
क्लिक किए गए फ़ीचर के `feature.properties` (KML का `<name>` और `<ExtendedData>`) को `var` में रखा जाता है, और बबल के अंदर `{{ place.name_en }}` की तरह पढ़ा जाता है।
हर फ़ीचर के लिए अलग बबल लिखने की ज़रूरत नहीं है।

```mapconductor show-code
// MapLibre का मैप व्यू
MapLibreMapView {
    // शुरुआती कैमरा: केंद्र का (अक्षांश, देशांतर) और zoom (जितना बड़ा, उतना पास)
    // यहाँ क्योटो का हिगाशियामा
    cameraPosition = MapCameraPosition(position = (34.9990, 135.7820), zoom = 15)
    // जापानी में स्थान-नामों वाला चमकीला मैप
    mapDesign = MapLibreDesign.OsmBrightJa

    // दबाई गई जगह। शुरू में null (अभी दबाया नहीं गया)
    var clickedAt = null
    // दबाए गए फ़ीचर के गुण (KML के <name> और <ExtendedData>)
    var place = null

    // दबाने पर मैप को लिखे हुए रूप में लौटाने वाला बटन
    ResetButton {}

    // KML फ़ाइल पढ़कर बनाने वाली लेयर (astro-kml)
    // रंग और रेखा की मोटाई के लिए KML में लिखी स्टाइल ही इस्तेमाल होती है
    KMLLayer {
        source = "./higashiyama.kml"  // KML फ़ाइल। relative path इस दस्तावेज़ से
        // फ़ीचर दबाने पर। feature दबाया गया फ़ीचर, position दबाई गई जगह
        onClick { feature, position ->
            clickedAt = position
            place = feature.properties  // सिर्फ़ गुण याद रखें
        }
    }

    // किसी फ़ीचर पर न लगने पर ही चलता है। बबल हटाता है
    onMapClick { clickedAt = null }

    // दबाया गया हो तो बबल दिखाएँ
    if (clickedAt != null) {
        // बबल। दबाई गई जगह से जुड़ा है
        InfoBubble {
            position = clickedAt  // दबाई गई जगह पर दिखाएँ
            // सामग्री Markdown है। {{ place.name_en }} की जगह दबाए गए फ़ीचर का नाम आता है
            // kind_en प्रकार, note_en विवरण (सब KML के <ExtendedData> के आइटम)
            content {
                **{{ place.name_en }}** ({{ place.kind_en }})

                {{ place.note_en }}
            }
        }
    }
}
```
