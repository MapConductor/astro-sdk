---
title: GeoPackage
description: एक ही .gpkg फ़ाइल से हवाई फ़ोटो की टाइलें और इमारतें, सड़कें, रेल लाइनें जैसे फ़ीचर एक के ऊपर एक दिखाता है। फ़ीचर पर क्लिक करने पर उसके attributes दिखते हैं।
category: extension
order: 7
---

GeoPackage (`.gpkg`) एक फ़ॉर्मेट है जो मैप की टाइलों और फ़ीचर (इमारतें, सड़कें आदि) को एक ही फ़ाइल में रखता है।
सर्वर सेट अप किए बिना, सिर्फ़ फ़ाइल रखकर उसे मैप पर दिखाया जा सकता है। ब्राउज़र पूरी फ़ाइल नहीं पढ़ता, सिर्फ़ उतना हिस्सा पढ़ता है जितना दिख रही जगह के लिए चाहिए।

```sh
npm install @mapconductor/astro-geopackage @mapconductor/astro-vectortile
```

इस पेज की `tokyo-station.gpkg` (लगभग 4 MB) में टोक्यो स्टेशन के आसपास के 2 तरह के डेटा हैं।

- `tokyo_station`: हवाई फ़ोटो की टाइलें। इन्हें `GeoPackageRasterLayer` से दिखाया जाता है।
- `building` `road` `railway` `waterarea` `label`: फ़ीचर। इन्हें `VectorTileLayer` से, रंग और लाइन की मोटाई तय करने वाली स्टाइल (`features.style.json`) के साथ दिखाया जाता है।

```mapconductor show-code
MapLibreMapView {
    cameraPosition = MapCameraPosition(position = (35.6812, 139.7671), zoom = 16)

    var picked = null
    var clickedAt = null

    GeoPackageRasterLayer {
        url = "./tokyo-station.gpkg"
        table = "tokyo_station"
        attribution = "स्रोत: [Geospatial Information Authority of Japan (GSI)](https://maps.gsi.go.jp/development/ichiran.html)"
    }

    VectorTileLayer {
        style = "./features.style.json"
        zIndex = 1
        onClick { feature, position ->
            picked = feature
            clickedAt = position
        }
    }

    onMapClick { clickedAt = null }

    if (clickedAt != null) {
        InfoBubble {
            position = clickedAt
            content {
                **{{ picked.sourceLayer }}** (id {{ picked.id }})

                टाइप कोड {{ picked.properties.ftCode }} · {{ picked.properties.knj }}
            }
        }
    }
}
```

इमारत, सड़क या रेल लाइन पर क्लिक करने पर उस फ़ीचर की टेबल का नाम (`feature.sourceLayer`) और attributes (`feature.properties`) बबल में दिखते हैं।
जगह के नाम (`label`) में नाम `knj` में होता है। खाली जगह पर क्लिक करने पर बबल बंद हो जाता है।

क्लिक किया गया फ़ीचर GeoPackage के अंदर के index (R-tree) से, सिर्फ़ क्लिक की गई जगह के आसपास का हिस्सा पढ़कर ढूँढा जाता है।
पूरी फ़ाइल दोबारा नहीं पढ़ी जाती। सिर्फ़ उन GeoPackage टेबलों के फ़ीचर क्लिक हो सकते हैं जो स्टाइल में बनाए गए हैं, और जो ऊपर बना है वही चुना जाता है।

## फ़ीचर की स्टाइल

`features.style.json` एक MapLibre स्टाइल है। डेटा की जगह `geopackage://` के बाद लिखी जाती है। इस डॉक्यूमेंट के बगल की फ़ाइल हो तो `./` से लिख सकते हैं।

```json
"sources": {
  "gpkg": { "type": "vector", "url": "geopackage://./tokyo-station.gpkg" }
},
"layers": [
  { "id": "building-0", "type": "fill", "source": "gpkg", "source-layer": "building",
    "paint": { "fill-color": "#f59e0b", "fill-opacity": 0.45 } }
]
```

`source-layer` में GeoPackage की टेबल का नाम (जैसे `building`) लिखें।

बहुत ज़्यादा डेटा दिखाना हो तब भी GeoPackage अच्छा विकल्प है। सैकड़ों MB की फ़ाइल में भी सिर्फ़ दिख रही जगह के लिए ज़रूरी हिस्सा पढ़ा जाता है, इसलिए पेज खुलते ही मैप दिख जाता है (फ़ाइल में फ़ीचर को जगह की नज़दीकी के क्रम में रखने से यह और तेज़ होता है)।

डेटा: Geospatial Information Authority of Japan (सीमलेस हवाई फ़ोटो, वेक्टर टाइल प्रायोगिक सेवा) के डेटा को प्रोसेस करके बनाया गया।
