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
MapLibreMapView2D {
    cameraPosition = MapCameraPosition(position = (15.0, 160.0), zoom = 1.3)
    mapDesign = MapLibreDesign.MapTilerBasicJa

    var quake = null
    var clickedAt = null

    GeoJSONLayer {
        source = "./earthquakes.geojson"
        fillColor = "#dc2626cc"
        strokeColor = Color.White
        strokeWidth = 1
        pointRadius = 4
        onClick { feature, position ->
            quake = feature
            clickedAt = position
        }
    }

    onMapClick { clickedAt = null }

    if (clickedAt != null) {
        InfoBubble {
            position = clickedAt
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
