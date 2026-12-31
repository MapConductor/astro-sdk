---
title: Google Maps
description: मैप प्रोवाइडर को Google Maps पर बदलता है। सिर्फ़ मैप व्यू का नाम और डिज़ाइन बदलते हैं; अंदर का कोड वैसे ही लिखा जाता है।
category: provider
order: 2
---

`@mapconductor/astro-for-googlemaps` इंस्टॉल करने पर `GoogleMapView` इस्तेमाल कर सकते हैं। मार्कर, बबल और मैप के अंदर की बाकी चीज़ें MapLibre की तरह ही लिखी जाती हैं।

```sh
npm install @mapconductor/astro-for-googlemaps
```

Google Maps के मैप के लिए API key चाहिए। key को Markdown में न लिखें: उसे साइट की `.env` में `PUBLIC_GOOGLE_MAPS_API_KEY` के रूप में रखें, बिल्ड वहीं से पढ़ता है।
key ब्राउज़र तक पहुँचती है, इसलिए उसे इस्तेमाल कर सकने वाली साइटों को अपने डोमेन तक सीमित रखें।

```sh
# .env (रिपॉज़िटरी में न डालें)
PUBLIC_GOOGLE_MAPS_API_KEY=…
```

```mapconductor show-code
GoogleMapView {
    cameraPosition = MapCameraPosition(position = (35.6812, 139.7671), zoom = 14)
    mapDesign = GoogleMapDesign.Normal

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

`GoogleMapView2D` भी इस्तेमाल कर सकते हैं।
