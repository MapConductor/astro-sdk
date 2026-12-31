---
title: मैप को पहले जैसा करना
description: ResetButton से एक बटन रखता है, जो इस्तेमाल से बदले हुए मैप को डॉक्यूमेंट में लिखी हालत में वापस ले आता है।
category: start
order: 3
---

डॉक्यूमेंट के अंदर का मैप, पढ़ने वाले के खिसकाने या क्लिक करने से, लिखते समय वाली हालत से बदलता जाता है।
`ResetButton` रखने पर मैप के ऊपर गोल तीर वाला बटन दिखता है। उसे दबाने पर मैप डॉक्यूमेंट में लिखी हालत में वापस आ जाता है।

ये चीज़ें वापस आती हैं:

- कैमरा (`cameraPosition` में लिखी पोज़िशन, ज़ूम, दिशा और झुकाव)
- मैप का डिज़ाइन (`mapDesign`)
- सभी `var` (वे declare की गई वैल्यू पर लौटते हैं, इसलिए `if` से दिखाए-छिपाए जाने वाले बबल वगैरह भी पहले जैसे हो जाते हैं)
- elements की properties (drag करके हटाया गया मार्कर भी लिखी गई पोज़िशन पर लौट आता है)

नीचे के मैप में मार्कर को drag करें, क्लिक करके बबल खोलें या मैप को खिसकाएँ, फिर ऊपर दाईं ओर का बटन दबाकर देखें।

```mapconductor show-code
MapLibreMapView {
    cameraPosition = MapCameraPosition(position = (35.6812, 139.7671), zoom = 15)
    mapDesign = MapLibreDesign.OsmBrightJa

    var selected = null

    ResetButton { position = "right top"; label = "मैप को पहले जैसा करें" }

    Marker {
        id = "station"
        position = (35.6812, 139.7671)
        draggable = true
        icon = DefaultMarkerIcon(label = "स")
        onClick { marker -> selected = marker }
    }

    onMapClick { selected = null }

    if (selected != null) {
        InfoBubble {
            marker = selected
            content { **टोक्यो स्टेशन** — drag करने के बाद भी, बटन से यह अपनी जगह पर लौट आता है। }
        }
    }
}
```

## बटन की जगह

`position` को `"क्षैतिज ऊर्ध्वाधर"` के 2 शब्दों में लिखें। क्षैतिज के लिए `left` / `center` / `right`, और ऊर्ध्वाधर के लिए `top` / `center` / `bottom` है (डिफ़ॉल्ट `"right top"`)।
कुछ मैप प्रोवाइडर में ज़ूम जैसे बटन पहले से किसी कोने में दिखते हैं (ArcGIS में ऊपर बाईं ओर)। ऐसी जगह चुनें जहाँ वे आपस में न टकराएँ।
नीचे की पंक्ति (`bottom`) वाला बटन attribution की लाइन के ऊपर रखा जाता है।

`label` वह विवरण है जो बटन पर माउस ले जाने पर दिखता है, और वह नाम भी जिसे screen reader पढ़ता है (डिफ़ॉल्ट अंग्रेज़ी में `"Reset the map"`)।

## पेज की script से

बटन मैप व्यू का `reset()` कॉल करता है, और उसके बाद मैप व्यू को `mc-reset` event भेजता है।
`<script>` से मैप में जोड़ी गई चीज़ें इस event को सुनकर खुद को पहले जैसा कर सकती हैं।

```js
document.getElementById('my-map').addEventListener('mc-reset', () => {
  // script ने जो बदला है उसे पहले जैसा करें
});
```
