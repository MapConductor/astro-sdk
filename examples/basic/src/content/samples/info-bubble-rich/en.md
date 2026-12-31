---
title: Writing Markdown in a bubble
description: A bubble written in Markdown, with a heading, a description, a rating (★), a link and an image.
category: bubble
order: 2
---

Inside a bubble's `content { … }` is Markdown. You can use headings, emphasis, lists, links and images.
A relative image path is resolved from where this document is, and the image is optimized like the page's other images.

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

                An urban park 5 km from east to west, with museums and a botanical garden.

                **Rating** ★★★★☆ (4.6)

                - Opened: 1870
                - [Official site](https://goldengatepark.com/)
            }
        }
    }
}
```

## HTML you can write

You can also write HTML in the text, but only the tags that GitHub shows in a README get through (`<br>`, `<kbd>`, `<details>` and so on).
Attributes such as `style` and `onclick`, and `<script>`, are removed. The image above is sized with `<img height="88">`. A `<img>` with a relative path is optimized just like a Markdown image.
