---
title: मार्कर के label की पोज़िशन
description: DefaultMarkerIcon के labelPosition से label को पिन के ऊपर, नीचे, बाएँ या दाएँ रखता है।
category: marker
order: 2
---

`DefaultMarkerIcon` का `labelPosition`, label की जगह को `"क्षैतिज ऊर्ध्वाधर"` के 2 शब्दों से तय करता है।
क्षैतिज के लिए `left` / `center` / `right`, और ऊर्ध्वाधर के लिए `top` / `center` / `bottom` है।
शिनशू यूनिवर्सिटी (मात्सुमोतो) के आसपास 9 तरह की पोज़िशन दिखाई गई हैं।

```mapconductor show-code
// MapLibre का मैप व्यू
MapLibreMapView {
    // शुरुआती कैमरा: केंद्र का (अक्षांश, देशांतर) और zoom (जितना बड़ा, उतना पास)
    cameraPosition = MapCameraPosition(position = (36.2526, 137.9828), zoom = 14)
    // जापानी में स्थान-नामों वाला चमकीला मैप
    mapDesign = MapLibreDesign.OsmBrightJa

    // 3 पंक्ति × 3 कॉलम में मार्कर। ; से अलग करके एक लाइन में लिख सकते हैं
    // labelPosition लेबल रखने की जगह। "क्षैतिज ऊर्ध्वाधर" के 2 शब्द
    // (क्षैतिज: left / center / right, ऊर्ध्वाधर: top / center / bottom)
    // ऊपर की पंक्ति: लेबल पिन के ऊपर (top)
    Marker { position = (36.2566, 137.9758); icon = DefaultMarkerIcon(label = "left top", labelPosition = "left top") }
    Marker { position = (36.2566, 137.9828); icon = DefaultMarkerIcon(label = "center top", labelPosition = "center top") }
    Marker { position = (36.2566, 137.9898); icon = DefaultMarkerIcon(label = "right top", labelPosition = "right top") }
    // बीच की पंक्ति: ऊर्ध्वाधर center। सिर्फ़ "center center" (डिफ़ॉल्ट) में
    // लेबल पिन के अंदर रहता है
    Marker { position = (36.2526, 137.9758); icon = DefaultMarkerIcon(label = "left center", labelPosition = "left center") }
    Marker { position = (36.2526, 137.9828); icon = DefaultMarkerIcon(label = "शि", labelPosition = "center center") }
    Marker { position = (36.2526, 137.9898); icon = DefaultMarkerIcon(label = "right center", labelPosition = "right center") }
    // नीचे की पंक्ति: लेबल पिन के नीचे (bottom)
    Marker { position = (36.2486, 137.9758); icon = DefaultMarkerIcon(label = "left bottom", labelPosition = "left bottom") }
    Marker { position = (36.2486, 137.9828); icon = DefaultMarkerIcon(label = "center bottom", labelPosition = "center bottom") }
    Marker { position = (36.2486, 137.9898); icon = DefaultMarkerIcon(label = "right bottom", labelPosition = "right bottom") }
}
```

सिर्फ़ `"center center"` (डिफ़ॉल्ट) में label पिन के अंदर आता है। अंदर आने वाला टेक्स्ट लगभग 1–2 अक्षर का होना चाहिए।
