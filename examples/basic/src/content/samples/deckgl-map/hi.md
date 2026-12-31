---
title: deck.gl
description: मैप प्रोवाइडर को deck.gl पर बदलता है। सिर्फ़ मैप व्यू का नाम और डिज़ाइन बदलते हैं; अंदर का कोड वैसे ही लिखा जाता है।
category: provider
order: 12
---

`@mapconductor/astro-for-deckgl` इंस्टॉल करने पर `DeckGLMapView` इस्तेमाल कर सकते हैं। मार्कर, बबल और मैप के अंदर की बाकी चीज़ें MapLibre की तरह ही लिखी जाती हैं।

```sh
npm install @mapconductor/astro-for-deckgl
```

API key की ज़रूरत नहीं है।

```mapconductor show-code
DeckGLMapView {
    cameraPosition = MapCameraPosition(position = (35.6812, 139.7671), zoom = 14)
    mapDesign = DeckGLDesign.Standard

    var selected = null

    Marker {
        id = "tokyo-station"
        position = (35.6812, 139.7671)
        icon = DefaultMarkerIcon(fillColor = "#e60012", label = "स")
        onClick { marker -> selected = marker }
    }

    onMapClick { selected = null }

    if (selected != null) {
        InfoBubble {
            marker = selected
            content { **टोक्यो स्टेशन** }
        }
    }
}
```
