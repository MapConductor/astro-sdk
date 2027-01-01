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
// MapLibre का मैप व्यू
MapLibreMapView {
    // शुरुआती कैमरा: केंद्र का (अक्षांश, देशांतर) और zoom (जितना बड़ा, उतना पास)
    cameraPosition = MapCameraPosition(position = (35.6812, 139.7671), zoom = 14)
    // जापानी में स्थान-नामों वाला चमकीला मैप
    mapDesign = MapLibreDesign.OsmBrightJa

    // टोक्यो स्टेशन मार्कर का आइकन। हर बार दबाने पर बदलता है, इसलिए var में
    // ImageIcon इमेज वाला आइकन। पहला मान इमेज फ़ाइल
    // (इस दस्तावेज़ से relative path)
    // iconSize इमेज बनाने वाले वर्ग की एक भुजा (dp = स्क्रीन पर लंबाई)
    // anchor: इमेज का कौन-सा बिंदु स्थान पर रहे। चौड़ाई/ऊँचाई के अनुपात में,
    // Offset(0.5, 1.0) निचले किनारे का बीच (पिन की नोक)
    var station = ImageIcon("./pin-red.png", iconSize = 48.dp, anchor = Offset(0.5, 1.0))
    // अभी का रंग याद रखने वाला मान। "red" → "blue" → "green" क्रम में घूमता है
    var color = "red"

    // दबाने पर शुरुआती हालत (लाल पिन) में लौटाने वाला बटन
    ResetButton {}

    // टोक्यो स्टेशन का मार्कर। दबाने पर रंग बदलता है
    Marker {
        id = "station"  // मार्कर का नाम
        position = (35.6812, 139.7671)  // रखने की जगह (अक्षांश, देशांतर)
        icon = station  // ऊपर के var वाला आइकन इस्तेमाल करें
        // दबाने पर, अभी का रंग देखकर अगले रंग की इमेज लगाएँ
        // == यानी "बराबर"। if / else if / else से 3 तरह से बाँटें
        onClick {
            if (color == "red") {  // लाल हो तो नीला
                color = "blue"
                station = ImageIcon("./pin-blue.png", iconSize = 48.dp, anchor = Offset(0.5, 1.0))
            } else if (color == "blue") {  // नीला हो तो हरा
                color = "green"
                station = ImageIcon("./pin-green.png", iconSize = 48.dp, anchor = Offset(0.5, 1.0))
            } else {  // बाकी (हरा) हो तो लाल
                color = "red"
                station = ImageIcon("./pin-red.png", iconSize = 48.dp, anchor = Offset(0.5, 1.0))
            }
        }
    }
    // इम्पीरियल पैलेस का मार्कर। label देने पर इमेज पर अक्षर दिखते हैं
    // labelPosition लेबल की जगह ("क्षैतिज ऊर्ध्वाधर")। "center bottom" पिन के नीचे
    Marker {
        position = (35.6852, 139.7528)
        icon = ImageIcon("./pin-blue.png", iconSize = 40.dp, anchor = Offset(0.5, 1.0), label = "महल", labelPosition = "center bottom")
    }
    // गिंज़ा का मार्कर (हरी इमेज)
    Marker {
        position = (35.6745, 139.7700)
        icon = ImageIcon("./pin-green.png", iconSize = 40.dp, anchor = Offset(0.5, 1.0), label = "गिंज़ा", labelPosition = "center bottom")
    }
}
```
