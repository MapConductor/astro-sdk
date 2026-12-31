---
title: बबल की बुनियादी बातें
description: मार्कर पर सिर्फ़ टेक्स्ट वाला बबल लगाता है। यह शुरू से खुला रहता है, मार्कर से खुलता है और मैप से बंद होता है।
category: bubble
order: 1
---

सैन फ़्रांसिस्को में एक मार्कर रखकर उस पर सिर्फ़ टेक्स्ट वाला बबल लगाया गया है। बबल शुरू से खुला रहता है।
`var selected` की शुरुआती वैल्यू मार्कर का `id` (string) रखने पर बबल शुरू से खुली हालत में रहता है।

```mapconductor show-code
MapLibreMapView {
    cameraPosition = MapCameraPosition(position = (37.7749, -122.4194), zoom = 10)

    var selected = "simple-text-bubble"

    ResetButton {}

    Marker {
        id = "simple-text-bubble"
        position = (37.7749, -122.4194)
        icon = DefaultMarkerIcon(fillColor = "#2563eb", label = "SF", labelTextColor = Color.White)
        onClick { marker -> selected = marker }
    }

    onMapClick { selected = null }

    if (selected != null) {
        InfoBubble {
            marker = selected
            content { San Francisco - The Golden Gate City }
        }
    }
}
```

- मार्कर पर क्लिक करने पर बबल खुलता है।
- मैप पर कहीं और क्लिक करने पर बंद हो जाता है।

## कोड कैसे पढ़ें

मैप के नीचे का कोड वह Markdown code block है जिससे यह मैप लिखा गया है।

- `var selected` वह वैल्यू है जो याद रखती है कि किस मार्कर का बबल खुला है। वैल्यू बदलने पर मैप दोबारा बनता है।
- `onClick { marker -> selected = marker }` क्लिक किए गए मार्कर को रखता है, और `onMapClick { selected = null }` उसे खाली करता है।
- `if (selected != null)` के अंदर का `InfoBubble` तभी तक मैप पर दिखता है जब तक `selected` खाली नहीं है।
