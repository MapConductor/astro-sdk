---
title: कई बबल
description: 3 जगहों पर अलग-अलग बबल लगाता है। मार्कर से खोलें-बंद करें, और मैप पर क्लिक करने पर सभी बंद हो जाते हैं।
category: bubble
order: 3
---

सैन फ़्रांसिस्को की 3 जगहों पर अलग-अलग बबल लगाए गए हैं। शुरुआत में सभी खुले रहते हैं।
हर बबल के लिए एक `var` रखा गया है, और `if` से तय होता है कि कौन-सा दिखे।

```mapconductor show-code
// MapLibre का मैप व्यू
MapLibreMapView {
    // शुरुआती कैमरा: केंद्र का (अक्षांश, देशांतर) और zoom (जितना बड़ा, उतना पास)
    cameraPosition = MapCameraPosition(position = (37.7955, -122.4300), zoom = 12)

    // हर बबल के लिए एक-एक var, जो याद रखता है कि बबल खुला है या नहीं
    // true (खुला) / false (बंद)। शुरू में सब खुले हैं
    var bridgeOpen = true
    var towerOpen = true
    var pierOpen = true

    // 1: गोल्डन गेट ब्रिज
    Marker {
        id = "golden-gate-bridge"  // मार्कर का नाम। नीचे का InfoBubble इसी नाम से इसे बताता है
        position = (37.8199, -122.4783)  // (अक्षांश, देशांतर)
        icon = DefaultMarkerIcon(fillColor = "#dc2626", label = "1")  // लाल पिन पर "1"
        // दबाने पर खुला/बंद बदलें
        // खुला हो तो false, बंद हो तो true करें
        onClick {
            if (bridgeOpen) { bridgeOpen = false } else { bridgeOpen = true }
        }
    }
    // 2: कॉइट टावर (दबाने पर towerOpen बदलता है)
    Marker {
        id = "coit-tower"  // मार्कर का नाम
        position = (37.8024, -122.4058)
        icon = DefaultMarkerIcon(fillColor = "#2563eb", label = "2")
        onClick {
            if (towerOpen) { towerOpen = false } else { towerOpen = true }
        }
    }
    // 3: पियर 39 (दबाने पर pierOpen बदलता है)
    Marker {
        id = "pier-39"  // मार्कर का नाम
        position = (37.8087, -122.4098)
        icon = DefaultMarkerIcon(fillColor = "#16a34a", label = "3")
        onClick {
            if (pierOpen) { pierOpen = false } else { pierOpen = true }
        }
    }

    // मैप पर मार्कर के अलावा कहीं और दबाने पर सब बंद करें
    // एक इवेंट में किए सारे बदलावों के बाद मैप सिर्फ़ एक बार फिर से बनता है
    onMapClick {
        bridgeOpen = false
        towerOpen = false
        pierOpen = false
    }

    // जब तक bridgeOpen true है, तभी तक 1 का बबल दिखाएँ
    if (bridgeOpen) {
        InfoBubble {
            marker = "golden-gate-bridge"  // मार्कर को id (स्ट्रिंग) से बताएँ
            // सामग्री Markdown है (**…** बोल्ड)
            content { **Golden Gate Bridge** }
        }
    }
    // 2 का बबल
    if (towerOpen) {
        InfoBubble {
            marker = "coit-tower"
            content { **Coit Tower** }
        }
    }
    // 3 का बबल
    if (pierOpen) {
        InfoBubble {
            marker = "pier-39"
            content { **Pier 39** }
        }
    }
}
```
