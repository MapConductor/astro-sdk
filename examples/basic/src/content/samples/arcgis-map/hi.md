---
title: ArcGIS
description: मैप प्रोवाइडर को ArcGIS पर बदलता है। सिर्फ़ मैप व्यू का नाम बदलता है; अंदर का कोड वैसे ही लिखा जाता है।
category: provider
order: 1
---

मैप प्रोवाइडर मैप व्यू के नाम से चुना जाता है। `MapLibreMapView` को `ArcGISMapView` में बदलें, तो वही मार्कर और आकृतियाँ ArcGIS के मैप पर दिखती हैं।

## तैयारी

ArcGIS प्रोवाइडर इंस्टॉल करें। मैप लाइब्रेरी (`@arcgis/core`) उसके साथ ही इंस्टॉल हो जाती है।

```sh
npm install @mapconductor/astro-for-arcgis
```

ArcGIS के मैप के लिए API key चाहिए। key को Markdown में न लिखें: उसे साइट की `.env` में `PUBLIC_ARCGIS_API_KEY` के रूप में रखें, बिल्ड वहीं से पढ़ता है।

```sh
# .env (रिपॉज़िटरी में न डालें)
PUBLIC_ARCGIS_API_KEY=…
```

key ब्राउज़र तक पहुँचती है (ArcGIS के सभी वेब मैप में ऐसा ही है)। ArcGIS Location Platform की सेटिंग में key इस्तेमाल कर सकने वाली साइटों को अपने डोमेन तक सीमित रखें।

## 3D मैप (ArcGISMapView)

`ArcGISMapView` एक 3D ग्लोब है। `tilt` देने पर मैप ऊपर से तिरछा दिखता है। डिज़ाइन `ArcGISDesign` में से चुनें।

```mapconductor show-code
ArcGISMapView {
    cameraPosition = MapCameraPosition(position = (35.6586, 139.7454), zoom = 15, tilt = 60)
    mapDesign = ArcGISDesign.Streets

    Marker { position = (35.6586, 139.7454); icon = DefaultMarkerIcon(label = "ट") }
}
```

## 2D मैप (ArcGISMapView2D)

`ArcGISMapView2D` एक समतल मैप है। मार्कर पर क्लिक करने से बबल खुलता है।

```mapconductor show-code
ArcGISMapView2D {
    cameraPosition = MapCameraPosition(position = (35.6812, 139.7671), zoom = 14)
    mapDesign = ArcGISDesign.LightGray

    var selected = null

    Marker {
        id = "station"
        position = (35.6812, 139.7671)
        icon = DefaultMarkerIcon(fillColor = Color.Red, label = "स", labelTextColor = Color.White)
        onClick { marker -> selected = marker }
    }

    onMapClick { selected = null }

    if (selected != null) {
        InfoBubble {
            marker = selected
            content { **टोक्यो स्टेशन** — ArcGIS के 2D मैप पर भी बबल वैसे ही लिखा जाता है। }
        }
    }
}
```
