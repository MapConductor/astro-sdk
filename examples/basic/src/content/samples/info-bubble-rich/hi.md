---
title: बबल में Markdown लिखना
description: हेडिंग, विवरण, रेटिंग (★), लिंक और इमेज को Markdown में लिखा गया बबल।
category: bubble
order: 2
---

बबल के `content { … }` के अंदर Markdown होता है। हेडिंग, bold, लिस्ट, लिंक और इमेज इस्तेमाल किए जा सकते हैं।
इमेज का relative path इस डॉक्यूमेंट की जगह से resolve होता है, और पेज की दूसरी इमेज की तरह ही optimize होता है।

```mapconductor show-code
// MapLibre का मैप व्यू
MapLibreMapView {
    // शुरुआती कैमरा: केंद्र का (अक्षांश, देशांतर) और zoom (जितना बड़ा, उतना पास)
    cameraPosition = MapCameraPosition(position = (37.7950, -122.4700), zoom = 13)

    // जिस मार्कर का बबल खुला है। शुरुआती मान में मार्कर का id लिखें, तो
    // शुरू से ही बबल खुला रहता है
    var selected = "golden-gate-park"

    // गोल्डन गेट पार्क का मार्कर
    Marker {
        id = "golden-gate-park"  // मार्कर का नाम
        position = (37.7694, -122.4862)  // रखने की जगह (अक्षांश, देशांतर)
        icon = DefaultMarkerIcon(fillColor = "#16a34a", label = "🌲")  // हरी पिन; label में इमोजी भी
        // दबाए गए मार्कर को selected में रखें
        onClick { marker -> selected = marker }
    }

    // मैप पर कहीं और दबाने पर बंद करें
    onMapClick { selected = null }

    // जब तक selected null नहीं है, तभी तक बबल दिखाएँ
    if (selected != null) {
        // बबल
        InfoBubble {
            marker = selected  // चुने गए मार्कर से जोड़ें
            // यहाँ से नीचे के } तक Markdown है (इसके अंदर टिप्पणी नहीं लिख सकते)
            // ### शीर्षक, <img> इमेज (relative path इस दस्तावेज़ से),
            // **…** बोल्ड, - सूची, [टेक्स्ट](URL) लिंक
            content {
                ### Golden Gate Park

                <img src="./golden-gate-park.png" height="88" alt="Golden Gate Park">

                पूर्व से पश्चिम 5 km लंबा शहरी पार्क। इसमें म्यूज़ियम और बॉटैनिकल गार्डन हैं।

                **रेटिंग** ★★★★☆ (4.6)

                - खुला: 1870
                - [आधिकारिक वेबसाइट](https://goldengatepark.com/)
            }
        }
    }
}
```

## कौन-सा HTML लिखा जा सकता है

टेक्स्ट में HTML भी लिखा जा सकता है, लेकिन सिर्फ़ वही टैग चलते हैं जो GitHub के README में दिखते हैं (`<br>`, `<kbd>`, `<details>` आदि)।
`style` या `onclick` जैसे attributes और `<script>` हटा दिए जाते हैं। ऊपर की इमेज का आकार `<img height="88">` से तय किया गया है। relative path वाले `<img>` भी Markdown की इमेज की तरह optimize होते हैं।
