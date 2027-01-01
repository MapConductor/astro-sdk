---
title: Erdbeben weltweit (Geoobjekte anklicken)
description: Erdbeben der Magnitude 4,5 und mehr aus den letzten 30 Tagen. Ein Klick auf einen Punkt zeigt Stärke, Ort und Zeitpunkt des Bebens in einer Infoblase.
category: extension
order: 2
---

Das GeoJSON mit Erdbebendaten, das der United States Geological Survey (USGS) veröffentlicht, wird als rote Punkte auf die Karte gezeichnet.
Man sieht, dass viele Punkte entlang der Plattengrenzen rund um den Pazifik liegen.

Wenn Sie auf einen Punkt klicken, erhält `onClick` die Daten dieses Bebens. `feature` ist das angeklickte Beben (ein Eintrag des GeoJSON), `position` die angeklickte Stelle.
Hier wird das angeklickte Beben in `var quake` gespeichert, und der Text der Infoblase zeigt dessen Inhalt mit Ausdrücken wie `{{ quake.properties.mag }}`.

```mapconductor show-code
// Ebene (2D) Kartenansicht von MapLibre. Zeigt die ganze Welt auf einer Karte
MapLibreMapView2D {
    // Anfangskamera: Mittelpunkt (Breite, Länge) und zoom
    // Mit zoom = 1.3 passt die Welt um den Pazifik fast ganz hinein. Auch Brüche gehen
    cameraPosition = MapCameraPosition(position = (15.0, 160.0), zoom = 1.3)
    // Ruhige Karte mit japanischen Ortsnamen
    mapDesign = MapLibreDesign.MapTilerBasicJa

    // Das angeklickte Beben (ein Geoobjekt des GeoJSON). Anfangs null
    var quake = null
    // Die Klickstelle. Dort wird die Infoblase gezeigt
    var clickedAt = null

    // Ebene, die eine GeoJSON-Datei lädt und zeichnet (astro-geojson)
    GeoJSONLayer {
        source = "./earthquakes.geojson"  // Erdbeben-GeoJSON. Relativer Pfad ab diesem Dokument
        fillColor = "#dc2626cc"  // Füllung der Punkte ("#RRGGBBAA"; cc ist recht deckend)
        strokeColor = Color.White  // Randfarbe der Punkte
        strokeWidth = 1  // Randbreite (px auf dem Bildschirm)
        pointRadius = 4  // Radius der Punkte (px auf dem Bildschirm)
        // Beim Klick auf einen Punkt. Es gibt zwei Argumente:
        // feature ist das angeklickte Beben (ein GeoJSON-Eintrag), position die Klickstelle
        onClick { feature, position ->
            quake = feature
            clickedAt = position
        }
    }

    // Nur aufgerufen, wenn kein Punkt getroffen wurde. Blendet die Infoblase aus
    onMapClick { clickedAt = null }

    // Nach einem Klick die Infoblase zeigen
    if (clickedAt != null) {
        // Infoblase. Sie hängt an einer Stelle statt an einem Marker
        InfoBubble {
            position = clickedAt  // An der Klickstelle zeigen
            // Inhalt ist Markdown. An {{ … }} wird der Wert einer var eingesetzt
            // quake.properties.mag ist mag (Magnitude) aus den properties des GeoJSON
            // <br> ist ein Zeilenumbruch
            content {
                **Magnitude {{ quake.properties.mag }}**

                {{ quake.properties.place }}<br>
                {{ quake.properties.date }} · Tiefe {{ quake.properties.depth }} km
            }
        }
    }
}
```

## Werte in der Infoblase anzeigen

Schreiben Sie `{{ Variable }}` in den Text der Infoblase, wird dort der Wert dieser Variablen eingesetzt. Mit `.` gelangen Sie auch zu den Attributen (`properties`) des GeoJSON.
Ändert sich der Wert, ändert sich auch der Text der Infoblase. Berechnungen und Funktionen sind nicht möglich; der Wert wird nur so angezeigt, wie er ist.

- Ein Klick auf einen Punkt öffnet die Infoblase zu diesem Beben.
- Ein Klick auf einen anderen Punkt verschiebt die Infoblase dorthin, und ihr Inhalt wechselt zu diesem Beben.
- Ein Klick auf eine Stelle ohne Punkt schließt sie (`onMapClick` wird nur aufgerufen, wenn kein Punkt getroffen wurde).

Daten: [USGS Earthquake Hazards Program](https://earthquake.usgs.gov/earthquakes/feed/v1.0/geojson.php) (die letzten 30 Tage zum Stand 30.12.2026, ab M4,5). Gemeinfrei.
