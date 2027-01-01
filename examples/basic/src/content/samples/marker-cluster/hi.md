---
title: मार्कर क्लस्टरिंग
description: पूरे जापान के 24,526 डाकघर CSV फ़ाइल से लोड करता है। पास-पास के मार्कर एक साथ गिनती के रूप में दिखते हैं, और ज़ूम करने पर अलग हो जाते हैं।
category: extension
order: 6
---

`@mapconductor/astro-marker-clustering` इंस्टॉल करने पर `MarkerClusterGroup` इस्तेमाल कर सकते हैं।
इसके अंदर के मार्कर, स्क्रीन पर जो पास-पास हैं, एक समूह में मिला दिए जाते हैं। समूह पर क्लिक करने पर मैप ज़ूम होता है।

यहाँ पूरे जापान के 24,526 डाकघर बगल में रखी CSV फ़ाइल (`post-offices.csv`) से लोड किए गए हैं।
इतने सारे मार्कर को `Marker { … }` से एक-एक करके लिखना व्यावहारिक नहीं है, इसलिए `Markers { source = … }` से फ़ाइल का नाम दिया गया है।
डाकघर पर क्लिक करने पर उस row का नाम और पता बबल में दिखता है।

समूह का आइकन `clusterIcons` से तय किया जा सकता है। `ClusterIcon(minCount, icon)` की लिस्ट देने पर,
मार्कर की गिनती जिन `minCount` के बराबर या ज़्यादा है उनमें से सबसे बड़े वाले का `icon` इस्तेमाल होता है, और गिनती label के रूप में ऊपर दिखती है।
यहाँ 3, 10 और 50 की सीमा पर इमेज बदली गई है।

```sh
npm install @mapconductor/astro-marker-clustering
```

```mapconductor show-code
// MapLibre का मैप व्यू
MapLibreMapView {
    // शुरुआती कैमरा: केंद्र का (अक्षांश, देशांतर) और zoom (जितना बड़ा, उतना पास)
    cameraPosition = MapCameraPosition(position = (35.681, 139.767), zoom = 11)
    // जापानी में स्थान-नामों वाला चमकीला मैप
    mapDesign = MapLibreDesign.OsmBrightJa

    // दबाया गया डाकघर मार्कर। शुरू में null (कोई नहीं)
    var selected = null

    // क्लस्टरिंग: अंदर के मार्करों में से स्क्रीन पर पास वालों को एक में मिलाता है
    // समूह पर संख्या दिखती है। दबाने पर ज़ूम होकर अलग हो जाते हैं
    MarkerClusterGroup {
        clusterRadiusPx = 60  // स्क्रीन पर इस दूरी (px) के भीतर के मार्कर मिलाएँ
        // समूह के आइकन। संख्या minCount या ज़्यादा हो, उनमें सबसे बड़ा लगता है,
        // और संख्या लेबल बनकर ऊपर दिखती है (3 से कम पर SDK का डिफ़ॉल्ट आइकन)
        // anchor = Offset(0.5, 0.5) इमेज के केंद्र को स्थान पर रखता है
        clusterIcons = [
            // 3–9 मार्कर: छोटी इमेज (36dp)
            ClusterIcon(minCount = 3, icon = ImageIcon("./cluster-s.png", iconSize = 36.dp, anchor = Offset(0.5, 0.5), labelTextColor = Color.White)),
            // 10–49 मार्कर: मध्यम (44dp)
            ClusterIcon(minCount = 10, icon = ImageIcon("./cluster-m.png", iconSize = 44.dp, anchor = Offset(0.5, 0.5), labelTextColor = Color.White)),
            // 50 या ज़्यादा मार्कर: बड़ी इमेज (52dp)
            ClusterIcon(minCount = 50, icon = ImageIcon("./cluster-l.png", iconSize = 52.dp, anchor = Offset(0.5, 0.5), labelTextColor = Color.White)),
        ]
        // फ़ाइल से मार्कर एक साथ पढ़ें (हर पंक्ति एक मार्कर)
        Markers {
            // इस दस्तावेज़ के बगल की CSV। latitude व longitude कॉलम स्थान बनते हैं,
            // बाकी कॉलम (name, address आदि) मार्कर के extra में जाते हैं
            source = "./post-offices.csv"
            // पढ़े गए हर मार्कर पर लागू। दबाए गए को selected में रखें
            onClick { marker -> selected = marker }
        }
    }

    // मैप पर कहीं और दबाने पर बंद करें
    onMapClick { selected = null }

    // जब तक selected null नहीं है, तभी तक बबल दिखाएँ
    if (selected != null) {
        // बबल
        InfoBubble {
            marker = selected  // दबाए गए डाकघर से जोड़ें
            // सामग्री Markdown है। {{ … }} की जगह var का मान आता है
            // selected.extra.name यानी CSV के name कॉलम का मान
            content {
                **{{ selected.extra.name }}**

                {{ selected.extra.address }}
            }
        }
    }
}
```

## फ़ाइल से लोड करना

`Markers`, Android के `Markers(states)` के बराबर है। `source` में लिखी फ़ाइल के हर रिकॉर्ड से एक मार्कर बनता है।
`icon` जैसी properties और `onClick` लोड किए गए सभी मार्कर पर लागू होते हैं।

| फ़ाइल | पोज़िशन | `extra` में क्या जाता है |
| --- | --- | --- |
| GeoJSON (`.geojson`) | बिंदु (`Point`, `MultiPoint`) के निर्देशांक | `properties` |
| CSV (`.csv`) | `latitude` और `longitude` कॉलम (`lat` और `lng` / `lon` भी चलेंगे) | बाकी कॉलम (पहली row में कॉलम के नाम) |
| JSON (`.json`) | objects का array। CSV जैसे ही नाम वाले items | बाकी items |

अगर `id` नाम का item हो (GeoJSON में फ़ीचर का `id`), तो वही मार्कर का id बनता है।
जिन rows में पोज़िशन नहीं है, उन्हें छोड़ दिया जाता है।

लोड की गई वैल्यू मार्कर के `extra` में जाती हैं। क्लिक किए गए मार्कर को `var` में रखने पर बबल में `{{ selected.extra.name }}` की तरह पढ़ सकते हैं।
हाथ से लिखे `Marker` में भी इसी तरह `extra { … }` से वैल्यू रखी जा सकती हैं।

```kotlin
Marker {
    position = (35.680562, 139.769381)
    extra {
        name = "याएसु अंडरग्राउंड मॉल डाकघर"
        address = "याएसु 2-1"
    }
    onClick { marker -> selected = marker }
}
```

डेटा: Japan Post के डाकघरों की लोकेशन।
