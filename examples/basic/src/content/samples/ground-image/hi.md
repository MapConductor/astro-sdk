---
title: ज़मीन पर इमेज लगाना
description: दो कोने (दक्षिण-पश्चिम और उत्तर-पूर्व) तय करके हवाई फ़ोटो को ज़मीन पर लगाता है।
category: layer
order: 2
---

`GroundImage` इमेज को मैप पर एक आयत (`bounds`) में लगाता है। `imageUrl` का relative path इस डॉक्यूमेंट की जगह से resolve होता है।
यहाँ University of Eswatini की हवाई फ़ोटो लगाई गई है, और उसके किनारों को लाइन से घेरा गया है।

```mapconductor show-code
// MapLibre का मैप व्यू
MapLibreMapView {
    // शुरुआती कैमरा: केंद्र का (अक्षांश, देशांतर) और zoom (जितना बड़ा, उतना पास)
    // University of Eswatini के आसपास। दक्षिणी गोलार्ध है, इसलिए अक्षांश ऋणात्मक
    cameraPosition = MapCameraPosition(position = (-26.4792, 31.3062), zoom = 15)

    // इमेज को ज़मीन पर एक आयत में चिपकाएँ
    GroundImage {
        // चिपकाने का दायरा: दक्षिण-पश्चिम (southWest) और उत्तर-पूर्व (northEast)
        // के 2 कोने, (अक्षांश, देशांतर) में
        bounds = GeoRectBounds(southWest = (-26.484901, 31.299598), northEast = (-26.473569, 31.312881))
        imageUrl = "./university_of_eswatini.png"  // इमेज। relative path इस दस्तावेज़ से
        opacity = 1.0  // अपारदर्शिता (0–1)। 1.0 यानी बिल्कुल पारदर्शी नहीं
    }

    // इमेज के फ़्रेम को लाल रेखा से घेरें
    Polyline {
        // चारों कोनों से क्रम से गुज़रें, आख़िर में शुरुआती बिंदु पर लौटकर बंद करें
        points = [(-26.473569, 31.312881), (-26.473569, 31.299598), (-26.484901, 31.299598), (-26.484901, 31.312881), (-26.473569, 31.312881)]
        strokeColor = "#ff0000"  // लाल ("#RRGGBB")
        strokeWidth = 2.dp  // रेखा की मोटाई (dp = स्क्रीन पर लंबाई)
    }
}
```
