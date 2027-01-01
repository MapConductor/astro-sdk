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
// ArcGIS का 3D मैप व्यू (ग्लोब)। सिर्फ़ नाम बदलने से प्रोवाइडर बदल जाता है
ArcGISMapView {
    // शुरुआती कैमरा: केंद्र का (अक्षांश, देशांतर), zoom (जितना बड़ा, उतना पास),
    // tilt यानी ठीक ऊपर से कितने डिग्री झुकाकर देखें (60 पर तिरछे नीचे देखते हैं)
    cameraPosition = MapCameraPosition(position = (35.6586, 139.7454), zoom = 15, tilt = 60)
    // मैप का डिज़ाइन। ArcGISDesign में से चुनें (Streets सड़क मैप है)
    mapDesign = ArcGISDesign.Streets

    // टोक्यो टावर का मार्कर। ; से अलग करके एक लाइन में लिख सकते हैं
    // position है (अक्षांश, देशांतर), icon है मानक पिन पर "ट" अक्षर
    Marker { position = (35.6586, 139.7454); icon = DefaultMarkerIcon(label = "ट") }
}
```

## 2D मैप (ArcGISMapView2D)

`ArcGISMapView2D` एक समतल मैप है। मार्कर पर क्लिक करने से बबल खुलता है।

```mapconductor show-code
// ArcGIS का समतल (2D) मैप व्यू
ArcGISMapView2D {
    // शुरुआती कैमरा: केंद्र का (अक्षांश, देशांतर) और zoom (जितना बड़ा, उतना पास)
    cameraPosition = MapCameraPosition(position = (35.6812, 139.7671), zoom = 14)
    // हल्के ग्रे रंग का डिज़ाइन
    mapDesign = ArcGISDesign.LightGray

    // var वह मान है जिसे मैप याद रखता है। यहाँ: चुना गया मार्कर
    // null का मतलब "कुछ नहीं चुना"
    var selected = null

    // टोक्यो स्टेशन का मार्कर
    Marker {
        id = "station"  // मार्कर का नाम
        position = (35.6812, 139.7671)  // रखने की जगह (अक्षांश, देशांतर)
        // मानक पिन। fillColor भराव का रंग, label पिन के अंदर का अक्षर,
        // labelTextColor उस अक्षर का रंग
        icon = DefaultMarkerIcon(fillColor = Color.Red, label = "स", labelTextColor = Color.White)
        // दबाए गए मार्कर (marker) को selected में रखें
        onClick { marker -> selected = marker }
    }

    // मैप पर मार्कर के अलावा कहीं और दबाने पर चुनाव हटाएँ
    onMapClick { selected = null }

    // जब तक selected null नहीं है, तभी तक बबल दिखाएँ
    if (selected != null) {
        // बबल
        InfoBubble {
            marker = selected  // किस मार्कर से जोड़ना है
            // बबल की सामग्री। { } के अंदर Markdown है (**…** बोल्ड)
            content { **टोक्यो स्टेशन** — ArcGIS के 2D मैप पर भी बबल वैसे ही लिखा जाता है। }
        }
    }
}
```
