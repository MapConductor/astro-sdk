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
MapLibreMapView {
    cameraPosition = MapCameraPosition(position = (36.2526, 137.9828), zoom = 14)
    mapDesign = MapLibreDesign.OsmBrightJa

    Marker { position = (36.2566, 137.9758); icon = DefaultMarkerIcon(label = "left top", labelPosition = "left top") }
    Marker { position = (36.2566, 137.9828); icon = DefaultMarkerIcon(label = "center top", labelPosition = "center top") }
    Marker { position = (36.2566, 137.9898); icon = DefaultMarkerIcon(label = "right top", labelPosition = "right top") }
    Marker { position = (36.2526, 137.9758); icon = DefaultMarkerIcon(label = "left center", labelPosition = "left center") }
    Marker { position = (36.2526, 137.9828); icon = DefaultMarkerIcon(label = "शि", labelPosition = "center center") }
    Marker { position = (36.2526, 137.9898); icon = DefaultMarkerIcon(label = "right center", labelPosition = "right center") }
    Marker { position = (36.2486, 137.9758); icon = DefaultMarkerIcon(label = "left bottom", labelPosition = "left bottom") }
    Marker { position = (36.2486, 137.9828); icon = DefaultMarkerIcon(label = "center bottom", labelPosition = "center bottom") }
    Marker { position = (36.2486, 137.9898); icon = DefaultMarkerIcon(label = "right bottom", labelPosition = "right bottom") }
}
```

सिर्फ़ `"center center"` (डिफ़ॉल्ट) में label पिन के अंदर आता है। अंदर आने वाला टेक्स्ट लगभग 1–2 अक्षर का होना चाहिए।
