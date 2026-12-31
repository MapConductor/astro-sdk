---
title: लाइन पर क्लिक करना
description: जियोडेसिक लाइन (लाल) और सीधी लाइन (नीली)। लाइन पर क्लिक करने पर क्लिक की गई जगह पर उसी रंग का मार्कर रखा जाता है।
category: shape
order: 1
---

हानेदा → सैन फ़्रांसिस्को → होनोलूलू को जियोडेसिक लाइन (`geodesic = true`, लाल) और सीधी लाइन (नीली) से जोड़ा गया है।
लाइन के `onClick` में क्लिक की जानकारी (`event`) आती है। `event.clicked` क्लिक की गई जगह है, और `event.state` क्लिक की गई लाइन (`event.state.id` से उस लाइन का `id` पता चलता है)।

```mapconductor show-code
MapLibreMapView {
    cameraPosition = MapCameraPosition(position = (35.5489, 139.7841), zoom = 4)

    var clickedAt = null
    var clickedLine = null

    Polyline {
        id = "geodesic"
        points = [(35.5494, 139.7798), (37.6213, -122.3790), (21.3187, -157.9225)]
        geodesic = true
        strokeColor = Color.Red
        strokeWidth = 4.dp
        onClick { event ->
            clickedAt = event.clicked
            clickedLine = event.state.id
        }
    }

    Polyline {
        id = "straight"
        points = [(35.5494, 139.7798), (37.6213, -122.3790), (21.3187, -157.9225)]
        strokeColor = Color.Blue
        strokeWidth = 4.dp
        onClick { event ->
            clickedAt = event.clicked
            clickedLine = event.state.id
        }
    }

    onMapClick { clickedAt = null }

    if (clickedAt != null) {
        if (clickedLine == "geodesic") {
            Marker { id = "clicked"; position = clickedAt; icon = DefaultMarkerIcon(fillColor = Color.Red) }
        } else {
            Marker { id = "clicked"; position = clickedAt; icon = DefaultMarkerIcon(fillColor = Color.Blue) }
        }
    }
}
```

जियोडेसिक लाइन पृथ्वी पर सबसे छोटा रास्ता है। मैप पर यह ऊँचे अक्षांशों की ओर उभरी हुई वक्र रेखा जैसी दिखती है।
