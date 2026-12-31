---
title: बबल में Markdown लिखना
description: हेडिंग, विवरण, रेटिंग (★), लिंक और इमेज को Markdown में लिखा गया बबल।
category: bubble
order: 2
---

बबल के `content { … }` के अंदर Markdown होता है। हेडिंग, bold, लिस्ट, लिंक और इमेज इस्तेमाल किए जा सकते हैं।
इमेज का relative path इस डॉक्यूमेंट की जगह से resolve होता है, और पेज की दूसरी इमेज की तरह ही optimize होता है।

```mapconductor show-code
MapLibreMapView {
    cameraPosition = MapCameraPosition(position = (37.7950, -122.4700), zoom = 13)

    var selected = "golden-gate-park"

    Marker {
        id = "golden-gate-park"
        position = (37.7694, -122.4862)
        icon = DefaultMarkerIcon(fillColor = "#16a34a", label = "🌲")
        onClick { marker -> selected = marker }
    }

    onMapClick { selected = null }

    if (selected != null) {
        InfoBubble {
            marker = selected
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
