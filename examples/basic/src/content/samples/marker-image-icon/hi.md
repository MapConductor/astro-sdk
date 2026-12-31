---
title: इमेज वाला मार्कर
description: ImageIcon से इमेज फ़ाइल को मार्कर का आइकन बनाता है।
category: marker
order: 3
---

`ImageIcon` में मार्कर के लिए इस्तेमाल होने वाली इमेज दी जाती है।

- Markdown वाले फ़ोल्डर में रखी इमेज को `"./pin-red.png"` की तरह relative path से लिखें। बिल्ड उसे साइट की फ़ाइल के रूप में serve करता है।
- `https://` URL भी लिखा जा सकता है। ऐसे में इमेज के सर्वर को CORS से लोड करने की अनुमति देनी होगी।
- इमेज `iconSize` आकार के वर्ग में बनाई जाती है। जिस इमेज का aspect ratio अलग है, उसके खाली हिस्से को पारदर्शी रखकर उसे वर्ग बना लें।
- `anchor` बताता है कि इमेज का कौन-सा बिंदु मैप की पोज़िशन पर रखा जाए। यह इमेज की चौड़ाई और ऊँचाई के अनुपात में होता है; `Offset(0.5, 1.0)` नीचे के किनारे का बीच (पिन की नोक) है।
- `label` देने पर टेक्स्ट इमेज के ऊपर दिखता है।

लाल पिन पर क्लिक करने पर उसका रंग बारी-बारी से बदलता है।

```mapconductor show-code
MapLibreMapView {
    cameraPosition = MapCameraPosition(position = (35.6812, 139.7671), zoom = 14)
    mapDesign = MapLibreDesign.OsmBrightJa

    var station = ImageIcon("./pin-red.png", iconSize = 48.dp, anchor = Offset(0.5, 1.0))
    var color = "red"

    ResetButton {}

    Marker {
        id = "station"
        position = (35.6812, 139.7671)
        icon = station
        onClick {
            if (color == "red") {
                color = "blue"
                station = ImageIcon("./pin-blue.png", iconSize = 48.dp, anchor = Offset(0.5, 1.0))
            } else if (color == "blue") {
                color = "green"
                station = ImageIcon("./pin-green.png", iconSize = 48.dp, anchor = Offset(0.5, 1.0))
            } else {
                color = "red"
                station = ImageIcon("./pin-red.png", iconSize = 48.dp, anchor = Offset(0.5, 1.0))
            }
        }
    }
    Marker {
        position = (35.6852, 139.7528)
        icon = ImageIcon("./pin-blue.png", iconSize = 40.dp, anchor = Offset(0.5, 1.0), label = "महल", labelPosition = "center bottom")
    }
    Marker {
        position = (35.6745, 139.7700)
        icon = ImageIcon("./pin-green.png", iconSize = 40.dp, anchor = Offset(0.5, 1.0), label = "गिंज़ा", labelPosition = "center bottom")
    }
}
```
