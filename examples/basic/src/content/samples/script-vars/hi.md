---
title: script से var लिखना
description: पेज की script से मैप का var बदलकर बस चलाता है। बस पर क्लिक करने पर वह रुक जाती है।
category: script
order: 2
---

block के `var` को पेज की script से `getMapScript("मैप की id").vars` के ज़रिए पढ़ा और लिखा जा सकता है (मैप चालू होने से पहले चलने वाली script में `await whenMapScript("मैप की id")`)।
लिखने पर block दोबारा evaluate होता है और मैप दोबारा बनता है। समय या बाहरी डेटा के हिसाब से मैप को बदलना हो, तब इसका इस्तेमाल करें।

यहाँ script हर 0.2 सेकंड में `busAt` लिखती है और बस को एक चक्कर लगवाती है। बस पर क्लिक करने पर `running` बदल जाता है और बस रुक जाती है।

```mapconductor show-code
// MapLibre का मैप व्यू
MapLibreMapView {
    // मैप व्यू का नाम। पेज की स्क्रिप्ट whenMapScript("bus-map") से
    // इस मैप को बताती है और नीचे के var पढ़ती-लिखती है
    id = "bus-map"
    // शुरुआती कैमरा: केंद्र का (अक्षांश, देशांतर) और zoom (जितना बड़ा, उतना पास)
    cameraPosition = MapCameraPosition(position = (35.6735, 139.7713), zoom = 14)
    // जापानी में स्थान-नामों वाला चमकीला मैप
    mapDesign = MapLibreDesign.OsmBrightJa

    // बस की जगह (अक्षांश, देशांतर)। स्क्रिप्ट हर 0.2 सेकंड में बदलती है
    // हर बार बदलने पर मैप फिर से बनता है और बस चलती है
    var busAt = (35.6812, 139.7671)
    // चल रही है या नहीं। स्क्रिप्ट सिर्फ़ true रहते हुए busAt आगे बढ़ाती है
    var running = true

    // बस का रास्ता। आख़िरी बिंदु शुरुआती बिंदु जैसा रखकर पूरा चक्कर बनता है
    Polyline {
        points = [(35.6812, 139.7671), (35.6717, 139.7650), (35.6654, 139.7707), (35.6702, 139.7796), (35.6812, 139.7671)]
        strokeColor = "#f59e0b"  // रेखा का रंग ("#RRGGBB")
        strokeWidth = 4.dp  // रेखा की मोटाई (dp = स्क्रीन पर लंबाई)
    }

    // बस का मार्कर
    Marker {
        id = "bus"  // मार्कर का नाम
        position = busAt  // स्थान को var से बाँधें → busAt बदलते ही चलता है
        icon = DefaultMarkerIcon(fillColor = "#f59e0b", label = "🚌")  // पिन के अंदर बस का इमोजी
        // दबाने पर चलना/रुकना बदलें
        onClick {
            if (running) { running = false } else { running = true }
        }
    }
}
```

script (`script.ts`) का मुख्य हिस्सा ये 3 लाइनें हैं।

```ts
// bus-map मैप के चालू होने का इंतज़ार करें, फिर उसके var का डिब्बा (vars) लें
const { vars } = await whenMapScript('bus-map');
// हर 200 मिलीसेकंड (0.2 सेकंड) पर दोहराएँ
setInterval(() => {
  // चलते समय ही, समय से बस की जगह निकालकर busAt में लिखें
  // लिखने पर DSL ब्लॉक फिर से चलते हैं और मार्कर हिलता है
  if (vars.running) vars.busAt = positionAt(performance.now());
}, 200);
```

`positionAt` समय से स्टॉप के बीच की पोज़िशन निकालता है (गणना script का काम है; DSL में गणना नहीं रखी गई है)।
