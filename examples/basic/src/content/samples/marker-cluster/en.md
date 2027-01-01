---
title: Marker clustering
description: Loads 24,526 post offices across Japan from a CSV file. Nearby markers are grouped and shown as a count, and they split apart as you zoom in.
category: extension
order: 6
---

Install `@mapconductor/astro-marker-clustering` to use `MarkerClusterGroup`.
The markers inside it are grouped with the ones near them on screen. Click a group to zoom in.

Here 24,526 post offices across Japan are loaded from a CSV file placed next to the page (`post-offices.csv`).
Writing that many one at a time as `Marker { … }` isn't realistic, so `Markers { source = … }` names the file instead.
Click a post office, and the name and address from its row appear in a bubble.

Set the group icons with `clusterIcons`. List `ClusterIcon(minCount, icon)` entries, and
the `icon` of the largest one whose `minCount` the marker count reaches is used, with the count laid over it as a label.
Here the image changes at 3, 10 and 50 markers.

```sh
npm install @mapconductor/astro-marker-clustering
```

```mapconductor show-code
// MapLibre map view
MapLibreMapView {
    // Initial camera: the center as (lat, lng) and zoom (higher = closer)
    cameraPosition = MapCameraPosition(position = (35.681, 139.767), zoom = 11)
    // A bright map with place names in Japanese
    mapDesign = MapLibreDesign.OsmBrightJa

    // The clicked post office marker. null (none) at first
    var selected = null

    // Clustering: merges markers inside that are close together on screen into one
    // A cluster shows its count. Clicking it zooms in and splits it up
    MarkerClusterGroup {
        clusterRadiusPx = 60  // Merge markers within this distance (px) on screen
        // Cluster icons. The largest one whose minCount the count reaches is used,
        // with the count drawn on it as a label (under 3, the SDK's default icon)
        // anchor = Offset(0.5, 0.5) aligns the image's center with the position
        clusterIcons = [
            // 3 to 9: a small image (36dp)
            ClusterIcon(minCount = 3, icon = ImageIcon("./cluster-s.png", iconSize = 36.dp, anchor = Offset(0.5, 0.5), labelTextColor = Color.White)),
            // 10 to 49: medium (44dp)
            ClusterIcon(minCount = 10, icon = ImageIcon("./cluster-m.png", iconSize = 44.dp, anchor = Offset(0.5, 0.5), labelTextColor = Color.White)),
            // 50 or more: a large image (52dp)
            ClusterIcon(minCount = 50, icon = ImageIcon("./cluster-l.png", iconSize = 52.dp, anchor = Offset(0.5, 0.5), labelTextColor = Color.White)),
        ]
        // Load markers from a file all at once (one row per marker)
        Markers {
            // A CSV next to this document. The latitude and longitude columns
            // give the position;
            // the other columns (name, address and so on) go into the marker's extra
            source = "./post-offices.csv"
            // Applies to every loaded marker. Puts the clicked one into selected
            onClick { marker -> selected = marker }
        }
    }

    // Clicking elsewhere on the map closes it
    onMapClick { selected = null }

    // Show the bubble only while selected is not null
    if (selected != null) {
        // Info bubble
        InfoBubble {
            marker = selected  // Attach it to the clicked post office
            // Content is Markdown. {{ … }} is replaced with the var's value
            // selected.extra.name is the value of the CSV's name column
            content {
                **{{ selected.extra.name }}**

                {{ selected.extra.address }}
            }
        }
    }
}
```

## Loading from a file

`Markers` corresponds to Android's `Markers(states)`. Each entry in the file written in `source` becomes one marker.
Properties such as `icon`, and `onClick`, apply to every loaded marker.

| File | Position | What goes into `extra` |
| --- | --- | --- |
| GeoJSON (`.geojson`) | Coordinates of points (`Point`, `MultiPoint`) | `properties` |
| CSV (`.csv`) | `latitude` and `longitude` columns (`lat` and `lng` / `lon` also work) | The other columns (the first row holds the column names) |
| JSON (`.json`) | An array of objects, with items named as in CSV | The other items |

If there is an item called `id` (for GeoJSON, the feature's `id`), it becomes the marker's id.
Rows without a position are skipped.

The loaded values go into the marker's `extra`. Put the clicked marker in a `var`, and the bubble can read them as `{{ selected.extra.name }}`.
A `Marker` you write by hand can hold values the same way, with `extra { … }`.

```kotlin
Marker {
    position = (35.680562, 139.769381)
    extra {
        name = "Yaesu Chikagai Post Office"
        address = "2-1 Yaesu"
    }
    onClick { marker -> selected = marker }
}
```

Data: post office locations from Japan Post.
