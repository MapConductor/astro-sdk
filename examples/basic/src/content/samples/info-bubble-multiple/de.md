---
title: Mehrere Infoblasen
description: Versieht drei Orte mit je einer Infoblase. Die Marker öffnen und schließen sie, ein Klick auf die Karte schließt alle.
category: bubble
order: 3
---

Drei Orte in San Francisco erhalten jeweils eine eigene Infoblase. Zu Beginn sind alle geöffnet.
Jede Infoblase hat ihre eigene `var` und wird mit `if` ein- und ausgeblendet.

```mapconductor show-code
// Kartenansicht von MapLibre
MapLibreMapView {
    // Anfangskamera: Mittelpunkt (Breite, Länge) und zoom (größer = näher)
    cameraPosition = MapCameraPosition(position = (37.7955, -122.4300), zoom = 12)

    // Pro Infoblase eine var, die sich merkt, ob sie offen ist
    // true (offen) / false (geschlossen). Anfangs sind alle offen
    var bridgeOpen = true
    var towerOpen = true
    var pierOpen = true

    // 1: Golden Gate Bridge
    Marker {
        id = "golden-gate-bridge"  // Name des Markers. Die InfoBubble unten spricht ihn damit an
        position = (37.8199, -122.4783)  // (Breite, Länge)
        icon = DefaultMarkerIcon(fillColor = "#dc2626", label = "1")  // Rote Nadel mit „1“
        // Beim Klick öffnen bzw. schließen
        // Ist sie offen, auf false setzen, ist sie geschlossen, auf true
        onClick {
            if (bridgeOpen) { bridgeOpen = false } else { bridgeOpen = true }
        }
    }
    // 2: Coit Tower (ein Klick schaltet towerOpen um)
    Marker {
        id = "coit-tower"  // Name des Markers
        position = (37.8024, -122.4058)
        icon = DefaultMarkerIcon(fillColor = "#2563eb", label = "2")
        onClick {
            if (towerOpen) { towerOpen = false } else { towerOpen = true }
        }
    }
    // 3: Pier 39 (ein Klick schaltet pierOpen um)
    Marker {
        id = "pier-39"  // Name des Markers
        position = (37.8087, -122.4098)
        icon = DefaultMarkerIcon(fillColor = "#16a34a", label = "3")
        onClick {
            if (pierOpen) { pierOpen = false } else { pierOpen = true }
        }
    }

    // Klick auf die Karte außerhalb eines Markers schließt alle
    // Änderungen in einem Ereignis werden gesammelt in einem Durchgang neu gezeichnet
    onMapClick {
        bridgeOpen = false
        towerOpen = false
        pierOpen = false
    }

    // Nur solange bridgeOpen true ist, die Infoblase von 1 zeigen
    if (bridgeOpen) {
        InfoBubble {
            marker = "golden-gate-bridge"  // Den Marker über seine id (Zeichenkette) ansprechen
            // Inhalt ist Markdown (**…** ist fett)
            content { **Golden Gate Bridge** }
        }
    }
    // Infoblase von 2
    if (towerOpen) {
        InfoBubble {
            marker = "coit-tower"
            content { **Coit Tower** }
        }
    }
    // Infoblase von 3
    if (pierOpen) {
        InfoBubble {
            marker = "pier-39"
            content { **Pier 39** }
        }
    }
}
```
