---
title: लाइन पर क्लिक करना
description: जियोडेसिक लाइन (लाल) और सीधी लाइन (नीली)। लाइन पर क्लिक करने पर क्लिक की गई जगह पर उसी रंग का मार्कर रखा जाता है।
category: shape
order: 1
---

हानेदा → सैन फ़्रांसिस्को → होनोलूलू को जियोडेसिक लाइन (`geodesic = true`, लाल) और सीधी लाइन (नीली) से जोड़ा गया है।
लाइन के `onClick` में क्लिक की जानकारी (`event`) आती है। `event.clicked` क्लिक की गई जगह है, और `event.state` क्लिक की गई लाइन (`event.state.id` से उस लाइन का `id` पता चलता है)।

```mapconductor show-code
// MapLibre का मैप व्यू
MapLibreMapView {
    // शुरुआती कैमरा: केंद्र का (अक्षांश, देशांतर) और zoom (जितना बड़ा, उतना पास)
    cameraPosition = MapCameraPosition(position = (35.5489, 139.7841), zoom = 4)

    // रेखा जहाँ दबाई गई। शुरू में null (अभी दबाई नहीं गई)
    var clickedAt = null
    // दबाई गई रेखा का id
    var clickedLine = null

    // जियोडेसिक पॉलीलाइन (लाल)। points के बिंदुओं को क्रम से जोड़ती है
    Polyline {
        id = "geodesic"  // रेखा का नाम। दबाने पर कौन-सी रेखा है, यह पहचानने में काम आता है
        // हानेदा → सैन फ़्रांसिस्को → होनोलूलू। हर बिंदु (अक्षांश, देशांतर)
        points = [(35.5494, 139.7798), (37.6213, -122.3790), (21.3187, -157.9225)]
        geodesic = true  // बिंदुओं को पृथ्वी पर सबसे छोटे रास्ते (जियोडेसिक) से जोड़ें
        strokeColor = Color.Red  // रेखा का रंग
        strokeWidth = 4.dp  // रेखा की मोटाई (dp = स्क्रीन पर लंबाई)
        // रेखा दबाने पर। event में दबाने की जानकारी मिलती है
        // event.clicked दबाई गई जगह, event.state दबाई गई रेखा
        onClick { event ->
            clickedAt = event.clicked
            clickedLine = event.state.id  // दबाई गई रेखा का id
        }
    }

    // उन्हीं 3 बिंदुओं को सीधी रेखा से जोड़ने वाली पॉलीलाइन (नीली)
    // geodesic न लिखें तो रेखा सीधी होती है
    Polyline {
        id = "straight"  // रेखा का नाम
        points = [(35.5494, 139.7798), (37.6213, -122.3790), (21.3187, -157.9225)]
        strokeColor = Color.Blue  // नीला
        strokeWidth = 4.dp
        // दबाने पर, उसी तरह जगह और id याद रखें
        onClick { event ->
            clickedAt = event.clicked
            clickedLine = event.state.id
        }
    }

    // जहाँ रेखा नहीं, वहाँ दबाने पर रखा गया मार्कर हटाएँ
    onMapClick { clickedAt = null }

    // रेखा दबाई गई हो तो, दबाई गई जगह पर मार्कर रखें
    if (clickedAt != null) {
        // दबाई गई रेखा जियोडेसिक हो तो लाल, वरना नीला मार्कर
        // ; से अलग करके एक लाइन में लिखा है। position में var वाली जगह दें
        if (clickedLine == "geodesic") {
            Marker { id = "clicked"; position = clickedAt; icon = DefaultMarkerIcon(fillColor = Color.Red) }
        } else {
            Marker { id = "clicked"; position = clickedAt; icon = DefaultMarkerIcon(fillColor = Color.Blue) }
        }
    }
}
```

जियोडेसिक लाइन पृथ्वी पर सबसे छोटा रास्ता है। मैप पर यह ऊँचे अक्षांशों की ओर उभरी हुई वक्र रेखा जैसी दिखती है।
