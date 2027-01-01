---
title: OpenLayers
description: मैप प्रोवाइडर को OpenLayers पर बदलता है। सिर्फ़ मैप व्यू का नाम और डिज़ाइन बदलते हैं; अंदर का कोड वैसे ही लिखा जाता है।
category: provider
order: 11
---

`@mapconductor/astro-for-openlayers` इंस्टॉल करने पर `OpenLayersMapView` इस्तेमाल कर सकते हैं। मार्कर, बबल और मैप के अंदर की बाकी चीज़ें MapLibre की तरह ही लिखी जाती हैं।

```sh
npm install @mapconductor/astro-for-openlayers
```

API key की ज़रूरत नहीं है।

```mapconductor show-code
// OpenLayers का मैप व्यू। { } के अंदर जो लिखें, वह इस मैप पर आता है
// दूसरे प्रोवाइडर से फ़र्क सिर्फ़ यह नाम और mapDesign है
OpenLayersMapView {
    // शुरुआती कैमरा: केंद्र का (अक्षांश, देशांतर) और zoom (जितना बड़ा, उतना पास)
    cameraPosition = MapCameraPosition(position = (35.6812, 139.7671), zoom = 14)
    // मैप का डिज़ाइन। OpenLayersDesign में से चुनें (OpenStreetMap का मैप)
    mapDesign = OpenLayersDesign.OpenStreetMap

    // var वह मान है जिसे मैप याद रखता है। यहाँ: चुना गया मार्कर
    // null का मतलब "कुछ नहीं चुना"। मान बदलते ही मैप फिर से बनता है
    var selected = null

    // एक मार्कर (मैप पर पिन) रखें
    Marker {
        id = "tokyo-station"  // मार्कर का नाम। कहीं और से इसे नाम लेकर बताने में काम आता है
        position = (35.6812, 139.7671)  // रखने की जगह (अक्षांश, देशांतर)
        // मानक पिन। fillColor "#RRGGBB" में भराव का रंग, label पिन के अंदर का अक्षर
        icon = DefaultMarkerIcon(fillColor = "#e60012", label = "स")
        // मार्कर दबाने पर। दबाया गया मार्कर marker में मिलता है,
        // उसे selected में रखकर "चुना गया" बनाते हैं
        onClick { marker -> selected = marker }
    }

    // मैप पर मार्कर के अलावा कहीं और दबाने पर चुनाव हटाएँ
    onMapClick { selected = null }

    // जब तक selected null नहीं है, अंदर का बबल मैप पर दिखता है
    if (selected != null) {
        // बबल
        InfoBubble {
            marker = selected  // किस मार्कर से जोड़ना है
            // बबल की सामग्री। { } के अंदर Markdown है (**…** बोल्ड)
            content { **टोक्यो स्टेशन** }
        }
    }
}
```
