---
title: Image markers
description: Uses an image file as a marker's icon with ImageIcon.
category: marker
order: 3
---

Pass `ImageIcon` the image to use for the marker.

- For an image in the same folder as the Markdown, write a relative path such as `"./pin-red.png"`. The build serves it as one of the site's files.
- You can also write an `https://` URL. In that case, the image's server must allow loading it with CORS.
- The image is drawn as a square of size `iconSize`. Make images with a different aspect ratio square first, with transparent margins.
- `anchor` sets which point of the image sits on the position on the map. It is a fraction of the image's width and height, and `Offset(0.5, 1.0)` is the center of the bottom edge (the tip of the pin).
- Add `label` to lay text over the image.

Click the red pin, and its color changes in turn.

```mapconductor show-code
// MapLibre map view
MapLibreMapView {
    // Initial camera: the center as (lat, lng) and zoom (higher = closer)
    cameraPosition = MapCameraPosition(position = (35.6812, 139.7671), zoom = 14)
    // A bright map with place names in Japanese
    mapDesign = MapLibreDesign.OsmBrightJa

    // Icon for the Tokyo Station marker. It is swapped on each click, so make it a var
    // ImageIcon is an image icon. The first argument is the image file
    // (relative to this document)
    // iconSize is the side of the square the image is drawn in (dp = length on screen)
    // anchor is which point of the image sits on the position, as a fraction
    // of width and height. Offset(0.5, 1.0) is the bottom center (the pin's tip)
    var station = ImageIcon("./pin-red.png", iconSize = 48.dp, anchor = Offset(0.5, 1.0))
    // Remembers the current color. Cycles "red" → "blue" → "green"
    var color = "red"

    // A button that goes back to the first state (the red pin)
    ResetButton {}

    // Marker for Tokyo Station. Clicking changes its color
    Marker {
        id = "station"  // The marker's name
        position = (35.6812, 139.7671)  // Where to place it (lat, lng)
        icon = station  // Use the icon from the var above
        // When clicked, look at the current color and switch to the next color's image
        // == means "equal". if / else if / else splits it three ways
        onClick {
            if (color == "red") {  // If red, go to blue
                color = "blue"
                station = ImageIcon("./pin-blue.png", iconSize = 48.dp, anchor = Offset(0.5, 1.0))
            } else if (color == "blue") {  // If blue, go to green
                color = "green"
                station = ImageIcon("./pin-green.png", iconSize = 48.dp, anchor = Offset(0.5, 1.0))
            } else {  // Otherwise (green), go to red
                color = "red"
                station = ImageIcon("./pin-red.png", iconSize = 48.dp, anchor = Offset(0.5, 1.0))
            }
        }
    }
    // Marker for the Imperial Palace. A label draws text over the image
    // labelPosition is where the label goes ("horizontal vertical").
    // "center bottom" is below the pin
    Marker {
        position = (35.6852, 139.7528)
        icon = ImageIcon("./pin-blue.png", iconSize = 40.dp, anchor = Offset(0.5, 1.0), label = "Palace", labelPosition = "center bottom")
    }
    // Marker for Ginza (the green image)
    Marker {
        position = (35.6745, 139.7700)
        icon = ImageIcon("./pin-green.png", iconSize = 40.dp, anchor = Offset(0.5, 1.0), label = "Ginza", labelPosition = "center bottom")
    }
}
```
