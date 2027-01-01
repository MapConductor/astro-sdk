---
title: Infoblasen-Grundlagen
description: Versieht einen Marker mit einer Infoblase, die nur Text enthält. Sie ist von Anfang an geöffnet, der Marker öffnet sie, die Karte schließt sie.
category: bubble
order: 1
---

In San Francisco wird ein Marker mit einer Infoblase platziert, die nur Text enthält. Die Infoblase ist von Anfang an geöffnet.
Setzen Sie den Anfangswert von `var selected` auf die `id` des Markers (eine Zeichenkette), dann ist sie von Beginn an offen.

```mapconductor show-code
// Kartenansicht von MapLibre. In { } steht, was auf der Karte liegt
MapLibreMapView {
    // Anfangs gezeigter Ort und Vergrößerung (Anfangsposition der Kamera)
    // position ist der Kartenmittelpunkt (Breite, Länge). Nord/Ost positiv, Süd/West negativ
    // zoom 0 zeigt die ganze Welt, jede Stufe mehr vergrößert auf das Doppelte
    // Hier 10, damit ganz San Francisco hineinpasst
    cameraPosition = MapCameraPosition(position = (37.7749, -122.4194), zoom = 10)

    // var ist ein Wert, den sich die Karte merkt. Hier der Marker mit offener Infoblase
    // Steht als Anfangswert die id (Zeichenkette) eines Markers da, ist er anfangs
    // ausgewählt
    // → die Infoblase ist von Anfang an offen
    var selected = "simple-text-bubble"

    // Schaltfläche, die die Karte auf den geschriebenen Zustand zurücksetzt (oben rechts)
    ResetButton {}

    // Marker (Nadel)
    Marker {
        id = "simple-text-bubble"  // Name des Markers. Derselbe wie der Anfangswert der var oben
        position = (37.7749, -122.4194)  // Position (Breite, Länge). Westliche Länge ist negativ
        // Standardnadel. fillColor ist die Füllfarbe ("#RRGGBB"), label der Text in der Nadel,
        // labelTextColor die Farbe dieses Textes
        icon = DefaultMarkerIcon(fillColor = "#2563eb", label = "SF", labelTextColor = Color.White)
        // Beim Klick den angeklickten Marker (marker) in selected speichern
        onClick { marker -> selected = marker }
    }

    // Klick auf die Karte außerhalb eines Markers setzt null → die Infoblase schließt sich
    onMapClick { selected = null }

    // Nur solange selected nicht null ist, erscheint die InfoBubble darin auf der Karte
    if (selected != null) {
        // Infoblase
        InfoBubble {
            marker = selected  // An welchen Marker sie gehört
            // Inhalt der Infoblase. In { } steht Markdown. Kurz passt es in eine Zeile
            content { San Francisco - The Golden Gate City }
        }
    }
}
```

- Ein Klick auf den Marker öffnet die Infoblase.
- Ein Klick an eine andere Stelle der Karte schließt sie.

## So lesen Sie den Code

Der Code unter der Karte ist der Markdown-Codeblock, der diese Karte beschreibt.

- `var selected` ist ein Wert, der sich merkt, welche Infoblase welches Markers geöffnet ist. Ändert sich der Wert, wird die Karte neu aufgebaut.
- `onClick { marker -> selected = marker }` speichert den angeklickten Marker, `onMapClick { selected = null }` leert den Wert.
- Das `InfoBubble` innerhalb von `if (selected != null)` erscheint nur auf der Karte, solange `selected` nicht leer ist.
