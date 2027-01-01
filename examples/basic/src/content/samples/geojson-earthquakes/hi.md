---
title: दुनिया के भूकंप (फ़ीचर पर क्लिक करें)
description: पिछले 30 दिनों में आए 4.5 या उससे ज़्यादा मैग्नीट्यूड के भूकंप। बिंदु पर क्लिक करने पर उस भूकंप की तीव्रता, जगह और समय बबल में दिखते हैं।
category: extension
order: 2
---

अमेरिकी भूवैज्ञानिक सर्वेक्षण (USGS) द्वारा प्रकाशित भूकंपों का GeoJSON मैप पर लाल बिंदुओं के रूप में दिखाया गया है।
आप देख सकते हैं कि ज़्यादातर बिंदु प्रशांत महासागर को घेरने वाली प्लेटों की सीमाओं के साथ-साथ फैले हैं।

बिंदु पर क्लिक करने पर उस भूकंप का डेटा `onClick` में पहुँचता है। `feature` क्लिक किया गया भूकंप (GeoJSON का एक रिकॉर्ड) है, और `position` क्लिक की गई जगह।
यहाँ क्लिक किए गए भूकंप को `var quake` में रखा गया है, और बबल के टेक्स्ट में `{{ quake.properties.mag }}` की तरह उसकी जानकारी दिखाई गई है।

```mapconductor show-code
// MapLibre का समतल (2D) मैप व्यू। पूरी दुनिया एक ही मैप पर दिखाता है
MapLibreMapView2D {
    // शुरुआती कैमरा: केंद्र का (अक्षांश, देशांतर) और zoom
    // zoom = 1.3 पर प्रशांत महासागर केंद्र में, लगभग पूरी दुनिया दिखती है
    // दशमलव मान भी लिख सकते हैं
    cameraPosition = MapCameraPosition(position = (15.0, 160.0), zoom = 1.3)
    // जापानी में स्थान-नामों वाला शांत रंगों का मैप
    mapDesign = MapLibreDesign.MapTilerBasicJa

    // दबाया गया भूकंप (GeoJSON का 1 फ़ीचर)। शुरू में null
    var quake = null
    // दबाई गई जगह। बबल कहाँ दिखे, यह तय करने में काम आती है
    var clickedAt = null

    // GeoJSON फ़ाइल पढ़कर बनाने वाली लेयर (astro-geojson)
    GeoJSONLayer {
        source = "./earthquakes.geojson"  // भूकंपों का GeoJSON। relative path इस दस्तावेज़ से
        fillColor = "#dc2626cc"  // बिंदु का भराव ("#RRGGBBAA"। cc यानी काफ़ी अपारदर्शी)
        strokeColor = Color.White  // बिंदु के किनारे का रंग
        strokeWidth = 1  // किनारे की मोटाई (स्क्रीन पर px)
        pointRadius = 4  // बिंदु की त्रिज्या (स्क्रीन पर px)
        // बिंदु दबाने पर। दो आर्ग्युमेंट मिलते हैं
        // feature दबाया गया भूकंप (GeoJSON का 1 फ़ीचर), position दबाई गई जगह
        onClick { feature, position ->
            quake = feature
            clickedAt = position
        }
    }

    // किसी बिंदु पर न लगने पर ही चलता है। बबल हटाता है
    onMapClick { clickedAt = null }

    // दबाया गया हो तो बबल दिखाएँ
    if (clickedAt != null) {
        // बबल। मार्कर से नहीं, जगह से जुड़ा है
        InfoBubble {
            position = clickedAt  // दबाई गई जगह पर दिखाएँ
            // सामग्री Markdown है। {{ … }} की जगह var का मान आता है
            // quake.properties.mag यानी GeoJSON के properties का mag (तीव्रता)
            // <br> नई लाइन है
            content {
                **मैग्नीट्यूड {{ quake.properties.mag }}**

                {{ quake.properties.place }}<br>
                {{ quake.properties.date }} · गहराई {{ quake.properties.depth }} km
            }
        }
    }
}
```

## बबल में वैल्यू दिखाना

बबल के टेक्स्ट में `{{ variable }}` लिखने पर उस variable की वैल्यू वहाँ आ जाती है। `.` से आगे बढ़कर GeoJSON के attributes (`properties`) भी पढ़े जा सकते हैं।
वैल्यू बदलने पर बबल का टेक्स्ट भी बदल जाता है। इसमें गणना या function नहीं लिखे जा सकते; वैल्यू जैसी है वैसी ही दिखाई जाती है।

- बिंदु पर क्लिक करने पर उस भूकंप का बबल खुलता है।
- दूसरे बिंदु पर क्लिक करने पर बबल वहाँ चला जाता है, और उसमें उस भूकंप की जानकारी आ जाती है।
- जहाँ कोई बिंदु नहीं है वहाँ क्लिक करने पर बबल बंद हो जाता है (`onMapClick` तभी कॉल होता है जब कोई बिंदु हिट न हुआ हो)।

डेटा: [USGS Earthquake Hazards Program](https://earthquake.usgs.gov/earthquakes/feed/v1.0/geojson.php) (2026-12-30 तक के पिछले 30 दिन, M4.5 या उससे ज़्यादा)। पब्लिक डोमेन।
