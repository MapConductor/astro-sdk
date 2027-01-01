---
title: जियोडेसिक पॉलीगॉन
description: एक ही त्रिभुज को सीधी भुजाओं (नीला) और जियोडेसिक भुजाओं (नारंगी) से बनाता है। क्लिक करने पर उसका नाम दिखता है।
category: shape
order: 2
---

एक ही 3 बिंदुओं को जोड़ने वाले दो त्रिभुज एक के ऊपर एक रखे गए हैं: एक की भुजाएँ सीधी हैं (नीला), दूसरे की जियोडेसिक (नारंगी, `geodesic = true`)।
क्लिक करने पर क्लिक की गई जगह पर बबल दिखता है।

```mapconductor show-code
// MapLibre का मैप व्यू
MapLibreMapView {
    // शुरुआती कैमरा: केंद्र का (अक्षांश, देशांतर) और zoom
    // zoom = 2 पर अटलांटिक के दोनों किनारे दिखते हैं (0 पर पूरी दुनिया)
    cameraPosition = MapCameraPosition(position = (50.0, -20.0), zoom = 2)

    // पॉलीगॉन जहाँ दबाया गया। शुरू में null (कोई नहीं)
    var clickedAt = null
    // दबाए गए पॉलीगॉन का id
    var clickedPolygon = null

    // पॉलीगॉन (नीला)। भुजाएँ मैप पर सीधी रेखाएँ हैं
    Polygon {
        id = "straight"  // पॉलीगॉन का नाम
        // लंदन, न्यूयॉर्क, रेक्याविक के 3 बिंदु। हर बिंदु (अक्षांश, देशांतर)
        points = [(51.4700, -0.4543), (40.6413, -73.7781), (64.1466, -21.9426)]
        fillColor = "#2563eb33"  // भराव। "#RRGGBBAA" का आख़िरी 33 हल्की अपारदर्शिता है
        strokeColor = "#2563eb"  // भुजाओं का रंग
        strokeWidth = 3.dp  // भुजाओं की मोटाई (dp = स्क्रीन पर लंबाई)
        // दबाने पर। event.clicked दबाई गई जगह, event.state दबाया गया पॉलीगॉन
        onClick { event ->
            clickedAt = event.clicked
            clickedPolygon = event.state.id  // दबाए गए पॉलीगॉन का id
        }
    }

    // उन्हीं 3 बिंदुओं का पॉलीगॉन (नारंगी)। इसकी भुजाएँ जियोडेसिक हैं
    Polygon {
        id = "geodesic"  // पॉलीगॉन का नाम
        points = [(51.4700, -0.4543), (40.6413, -73.7781), (64.1466, -21.9426)]
        geodesic = true  // भुजाओं को पृथ्वी पर सबसे छोटे रास्ते (जियोडेसिक) पर बनाएँ
        fillColor = "#ea580c33"  // नारंगी हल्का भराव
        strokeColor = "#ea580c"
        strokeWidth = 3.dp
        // दबाने पर, उसी तरह जगह और id याद रखें
        onClick { event ->
            clickedAt = event.clicked
            clickedPolygon = event.state.id
        }
    }

    // जहाँ पॉलीगॉन नहीं, वहाँ दबाने पर बबल हटाएँ
    onMapClick { clickedAt = null }

    // दबाया गया हो तो, दबाए गए पॉलीगॉन का नाम बबल में दिखाएँ
    if (clickedAt != null) {
        if (clickedPolygon == "geodesic") {  // नारंगी (जियोडेसिक) वाला हो तो
            // बबल। मार्कर से नहीं, जगह से जुड़ा है
            InfoBubble {
                position = clickedAt  // दबाई गई जगह पर दिखाएँ
                // सामग्री Markdown है (**…** बोल्ड)
                content { **जियोडेसिक पॉलीगॉन** (नारंगी) }
            }
        } else {  // वरना (नीला वाला)
            InfoBubble {
                position = clickedAt  // दबाई गई जगह पर दिखाएँ
                content { **सीधी भुजाओं वाला पॉलीगॉन** (नीला) }
            }
        }
    }
}
```

जहाँ दोनों एक-दूसरे पर आते हैं वहाँ क्लिक करने पर, ऊपर बना पॉलीगॉन चुना जाता है।
