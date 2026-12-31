---
title: Markdown in der Infoblase
description: Eine Infoblase mit Überschrift, Beschreibung, Bewertung (★), Link und Bild, geschrieben in Markdown.
category: bubble
order: 2
---

Der Inhalt von `content { … }` einer Infoblase ist Markdown. Sie können Überschriften, Hervorhebungen, Listen, Links und Bilder verwenden.
Relative Bildpfade werden vom Speicherort dieses Dokuments aus aufgelöst, und die Bilder werden wie die anderen Bilder der Seite optimiert.

```mapconductor show-code
MapLibreMapView {
    cameraPosition = MapCameraPosition(position = (37.7950, -122.4700), zoom = 13)

    var selected = "golden-gate-park"

    Marker {
        id = "golden-gate-park"
        position = (37.7694, -122.4862)
        icon = DefaultMarkerIcon(fillColor = "#16a34a", label = "🌲")
        onClick { marker -> selected = marker }
    }

    onMapClick { selected = null }

    if (selected != null) {
        InfoBubble {
            marker = selected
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
