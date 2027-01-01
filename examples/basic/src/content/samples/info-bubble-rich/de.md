---
title: Markdown in der Infoblase
description: Eine Infoblase mit Überschrift, Beschreibung, Bewertung (★), Link und Bild, geschrieben in Markdown.
category: bubble
order: 2
---

Der Inhalt von `content { … }` einer Infoblase ist Markdown. Sie können Überschriften, Hervorhebungen, Listen, Links und Bilder verwenden.
Relative Bildpfade werden vom Speicherort dieses Dokuments aus aufgelöst, und die Bilder werden wie die anderen Bilder der Seite optimiert.

```mapconductor show-code
// Kartenansicht von MapLibre
MapLibreMapView {
    // Anfangskamera: Mittelpunkt (Breite, Länge) und zoom (größer = näher)
    cameraPosition = MapCameraPosition(position = (37.7950, -122.4700), zoom = 13)

    // Marker mit offener Infoblase. Steht als Anfangswert die id eines Markers da,
    // beginnt sie bereits geöffnet
    var selected = "golden-gate-park"

    // Marker am Golden Gate Park
    Marker {
        id = "golden-gate-park"  // Name des Markers
        position = (37.7694, -122.4862)  // Position (Breite, Länge)
        icon = DefaultMarkerIcon(fillColor = "#16a34a", label = "🌲")  // Grün, Emoji als label
        // Den angeklickten Marker in selected speichern
        onClick { marker -> selected = marker }
    }

    // Klick auf eine andere Stelle der Karte schließt sie
    onMapClick { selected = null }

    // Die Infoblase nur zeigen, solange selected nicht null ist
    if (selected != null) {
        // Infoblase
        InfoBubble {
            marker = selected  // An den ausgewählten Marker hängen
            // Von hier bis zur } ist es Markdown (darin keine Kommentare möglich)
            // ### ist eine Überschrift, <img> ein Bild (relative Pfade ab diesem Dokument),
            // **…** ist fett, - ein Aufzählungspunkt, [Text](URL) ein Link
            content {
                ### Golden Gate Park

                <img src="./golden-gate-park.png" height="88" alt="Golden Gate Park">

                Ein Stadtpark mit 5 km Ost-West-Ausdehnung, mit Museen und einem botanischen Garten.

                **Bewertung** ★★★★☆ (4,6)

                - Eröffnet: 1870
                - [Offizielle Website](https://goldengatepark.com/)
            }
        }
    }
}
```

## Zulässiges HTML

Sie können auch HTML in den Text schreiben, doch es bleiben nur die Tags erhalten, die eine README auf GitHub anzeigt (`<br>`, `<kbd>`, `<details>` usw.).
Attribute wie `style` oder `onclick` sowie `<script>` werden entfernt. Die Größe des Bildes oben ist mit `<img height="88">` festgelegt. Auch `<img>` mit relativem Pfad wird wie ein Markdown-Bild optimiert.
