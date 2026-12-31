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
MapLibreMapView {
    id = "bus-map"
    cameraPosition = MapCameraPosition(position = (35.6735, 139.7713), zoom = 14)
    mapDesign = MapLibreDesign.OsmBrightJa

    var busAt = (35.6812, 139.7671)
    var running = true

    Polyline {
        points = [(35.6812, 139.7671), (35.6717, 139.7650), (35.6654, 139.7707), (35.6702, 139.7796), (35.6812, 139.7671)]
        strokeColor = "#f59e0b"
        strokeWidth = 4.dp
    }

    Marker {
        id = "bus"
        position = busAt
        icon = DefaultMarkerIcon(fillColor = "#f59e0b", label = "🚌")
        onClick {
            if (running) { running = false } else { running = true }
        }
    }
}
```

script (`script.ts`) का मुख्य हिस्सा ये 3 लाइनें हैं।

```ts
const { vars } = await whenMapScript('bus-map');
setInterval(() => {
  if (vars.running) vars.busAt = positionAt(performance.now());
}, 200);
```

`positionAt` समय से स्टॉप के बीच की पोज़िशन निकालता है (गणना script का काम है; DSL में गणना नहीं रखी गई है)।
