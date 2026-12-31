---
title: ज़मीन पर इमेज लगाना
description: दो कोने (दक्षिण-पश्चिम और उत्तर-पूर्व) तय करके हवाई फ़ोटो को ज़मीन पर लगाता है।
category: layer
order: 2
---

`GroundImage` इमेज को मैप पर एक आयत (`bounds`) में लगाता है। `imageUrl` का relative path इस डॉक्यूमेंट की जगह से resolve होता है।
यहाँ University of Eswatini की हवाई फ़ोटो लगाई गई है, और उसके किनारों को लाइन से घेरा गया है।

```mapconductor show-code
MapLibreMapView {
    cameraPosition = MapCameraPosition(position = (-26.4792, 31.3062), zoom = 15)

    GroundImage {
        bounds = GeoRectBounds(southWest = (-26.484901, 31.299598), northEast = (-26.473569, 31.312881))
        imageUrl = "./university_of_eswatini.png"
        opacity = 1.0
    }

    Polyline {
        points = [(-26.473569, 31.312881), (-26.473569, 31.299598), (-26.484901, 31.299598), (-26.484901, 31.312881), (-26.473569, 31.312881)]
        strokeColor = "#ff0000"
        strokeWidth = 2.dp
    }
}
```
