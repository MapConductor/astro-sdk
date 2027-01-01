---
title: मार्कर एनिमेशन
description: ऊपर से गिरना (Drop) और उछलना (Bounce)। मार्कर पर क्लिक करने पर उसका एनिमेशन चलता है।
category: marker
order: 1
---

`animation` में `MarkerAnimation.Drop` या `MarkerAnimation.Bounce` लिखने पर मार्कर मैप पर दिखते समय हिलता है।
मार्कर पर क्लिक करते समय `animation` को दोबारा assign करने पर एनिमेशन फिर से चलता है।

```mapconductor show-code
// MapLibre का मैप व्यू
MapLibreMapView {
    // शुरुआती कैमरा: केंद्र का (अक्षांश, देशांतर) और zoom (जितना बड़ा, उतना पास)
    cameraPosition = MapCameraPosition(position = (35.6812, 139.7671), zoom = 15)

    // ऊपर से गिरने वाला मार्कर
    Marker {
        id = "drop"  // मार्कर का नाम
        position = (35.6830, 139.7650)  // रखने की जगह (अक्षांश, देशांतर)
        icon = DefaultMarkerIcon(fillColor = "#2563eb", label = "Drop")  // नीली पिन
        animation = MarkerAnimation.Drop  // मैप पर आते समय ऊपर से गिरता है
        // दबाने पर उस मार्कर का animation फिर से दें → फिर से चलता है
        // marker.animation की तरह, मिले मार्कर की प्रॉपर्टी में सीधे मान दे सकते हैं
        onClick { marker -> marker.animation = MarkerAnimation.Drop }
    }

    // उछलने वाला मार्कर
    Marker {
        id = "bounce"  // मार्कर का नाम
        position = (35.6795, 139.7692)
        icon = DefaultMarkerIcon(fillColor = "#dc2626", label = "Bounce")  // लाल पिन
        animation = MarkerAnimation.Bounce  // मैप पर आते समय उछलता है
        // दबाने पर फिर से उछालें
        onClick { marker -> marker.animation = MarkerAnimation.Bounce }
    }
}
```
