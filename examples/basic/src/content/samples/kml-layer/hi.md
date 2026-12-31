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
MapLibreMapView {
    cameraPosition = MapCameraPosition(position = (34.9990, 135.7820), zoom = 15)
    mapDesign = MapLibreDesign.OsmBrightJa

    var clickedAt = null
    var place = null

    ResetButton {}

    KMLLayer {
        source = "./higashiyama.kml"
        onClick { feature, position ->
            clickedAt = position
            place = feature.properties
        }
    }

    onMapClick { clickedAt = null }

    if (clickedAt != null) {
        InfoBubble {
            position = clickedAt
            content {
                **{{ place.name_en }}** ({{ place.kind_en }})

                {{ place.note_en }}
            }
        }
    }
}
```
