---
title: Marker-Clustering
description: Lädt 24.526 Postämter in ganz Japan aus einer CSV-Datei. Nahe beieinander liegende Marker werden zusammengefasst und als Anzahl dargestellt; beim Hineinzoomen teilen sie sich auf.
category: extension
order: 6
---

Mit `@mapconductor/astro-marker-clustering` steht `MarkerClusterGroup` zur Verfügung.
Die darin enthaltenen Marker werden zusammengefasst, wenn sie auf dem Bildschirm nahe beieinander liegen. Ein Klick auf eine Gruppe zoomt hinein.

Hier werden 24.526 Postämter in ganz Japan aus einer danebenliegenden CSV-Datei (`post-offices.csv`) geladen.
So viele Marker einzeln mit `Marker { … }` zu schreiben, ist nicht praktikabel; deshalb wird die Datei mit `Markers { source = … }` angegeben.
Ein Klick auf ein Postamt zeigt Namen und Adresse aus der zugehörigen Zeile in einer Infoblase.

Das Symbol der Gruppen legen Sie mit `clusterIcons` fest. Führen Sie mehrere `ClusterIcon(minCount, icon)` auf,
wird das `icon` mit dem größten `minCount` verwendet, den die Anzahl der Marker erreicht, und die Anzahl wird als Beschriftung darübergelegt.
Hier wechselt das Bild bei 3, 10 und 50 Einträgen.

```sh
npm install @mapconductor/astro-marker-clustering
```

```mapconductor show-code
// Kartenansicht von MapLibre
MapLibreMapView {
    // Anfangskamera: Mittelpunkt (Breite, Länge) und zoom (größer = näher)
    cameraPosition = MapCameraPosition(position = (35.681, 139.767), zoom = 11)
    // Helle Karte mit japanischen Ortsnamen
    mapDesign = MapLibreDesign.OsmBrightJa

    // Marker des angeklickten Postamts. Anfangs null (keiner)
    var selected = null

    // Clustering: Marker darin, die auf dem Bildschirm nah beieinander liegen,
    // werden zu einem zusammengefasst
    // Ein Cluster zeigt die Anzahl. Ein Klick zoomt hinein und teilt ihn auf
    MarkerClusterGroup {
        clusterRadiusPx = 60  // Marker bis zu diesem Abstand (px) zusammenfassen
        // Symbole der Cluster. Verwendet wird das größte, dessen minCount erreicht ist,
        // mit der Anzahl als Beschriftung (unter 3 das Standardsymbol des SDK)
        // anchor = Offset(0.5, 0.5) legt die Bildmitte auf die Position
        clusterIcons = [
            // 3–9: kleines Bild (36dp)
            ClusterIcon(minCount = 3, icon = ImageIcon("./cluster-s.png", iconSize = 36.dp, anchor = Offset(0.5, 0.5), labelTextColor = Color.White)),
            // 10–49: mittleres Bild (44dp)
            ClusterIcon(minCount = 10, icon = ImageIcon("./cluster-m.png", iconSize = 44.dp, anchor = Offset(0.5, 0.5), labelTextColor = Color.White)),
            // Ab 50: großes Bild (52dp)
            ClusterIcon(minCount = 50, icon = ImageIcon("./cluster-l.png", iconSize = 52.dp, anchor = Offset(0.5, 0.5), labelTextColor = Color.White)),
        ]
        // Marker gesammelt aus einer Datei laden (eine Zeile = ein Marker)
        Markers {
            // CSV neben diesem Dokument. Die Spalten latitude und longitude geben die Position,
            // die übrigen Spalten (name, address usw.) landen in extra des Markers
            source = "./post-offices.csv"
            // Gilt für jeden geladenen Marker. Den angeklickten in selected speichern
            onClick { marker -> selected = marker }
        }
    }

    // Klick auf eine andere Stelle der Karte schließt sie
    onMapClick { selected = null }

    // Die Infoblase nur zeigen, solange selected nicht null ist
    if (selected != null) {
        // Infoblase
        InfoBubble {
            marker = selected  // An das angeklickte Postamt hängen
            // Inhalt ist Markdown. An {{ … }} wird der Wert einer var eingesetzt
            // selected.extra.name ist der Wert der Spalte name der CSV
            content {
                **{{ selected.extra.name }}**

                {{ selected.extra.address }}
            }
        }
    }
}
```

## Aus einer Datei laden

`Markers` entspricht `Markers(states)` unter Android. Für jeden Eintrag der unter `source` angegebenen Datei entsteht ein Marker.
Eigenschaften wie `icon` sowie `onClick` gelten für alle geladenen Marker.

| Datei | Position | Inhalt von `extra` |
| --- | --- | --- |
| GeoJSON (`.geojson`) | Koordinaten von Punkten (`Point`, `MultiPoint`) | `properties` |
| CSV (`.csv`) | Spalten `latitude` und `longitude` (auch `lat` und `lng` / `lon`) | die übrigen Spalten (die erste Zeile enthält die Spaltennamen) |
| JSON (`.json`) | Array von Objekten, mit denselben Feldnamen wie bei CSV | die übrigen Felder |

Gibt es ein Feld `id` (bei GeoJSON die `id` des Geoobjekts), wird es zur id des Markers.
Zeilen ohne Position werden übersprungen.

Die geladenen Werte landen in `extra` des Markers. Speichern Sie den angeklickten Marker in einer `var`, können Sie in der Infoblase Werte wie `{{ selected.extra.name }}` lesen.
Auch einem von Hand geschriebenen `Marker` können Sie auf dieselbe Weise mit `extra { … }` Werte mitgeben.

```kotlin
Marker {
    position = (35.680562, 139.769381)
    extra {
        name = "八重洲地下街郵便局"
        address = "八重洲2-1"
    }
    onClick { marker -> selected = marker }
}
```

Daten: Standorte der Postämter von Japan Post.
