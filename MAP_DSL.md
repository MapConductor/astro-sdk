# 地図 DSL（案）

Markdown の中に地図を書くための記法。2026-12-29 に方向を合意、この文書は**文法の案**（未実装）。
決まったら「未決」を消し、実装の進捗をここに足す。

## 目的と原則

- Astro の強みは Markdown で書けること。地図も `.md` の中にそのまま書けるようにする。
- MapConductor の売りは「どのプラットフォームでも文法が同じ」こと。この DSL は
  **「Android に DSL があったらこう書く」**を写したもので、Kotlin・Swift・TypeScript に並ぶ 5 つめの言語版として扱う。
  - **要素名・プロパティ名・イベント名は Android と同じ。** 違うのは値の書き方と記号だけ
    （Swift 版・TS 版と同じ規則）。
  - Android に無い短縮形は入れない（ASTRO_PORT.md の 2026-12-19 の決定と同じ）。
- いまの `.astro` コンポーネント（`<MapLibreMapView>` / `<Marker>` …）は残す。DSL は入口を 1 つ足すだけで、
  中では同じ `<mc-*>` 要素と `js-for-*` を使う。

## 例

````markdown
松本城の天守は国宝です。

```mapconductor
MapLibreMapView {
    cameraPosition = MapCameraPosition(position = (36.238, 137.969), zoom = 15)

    var selectedMarker = null

    Marker {
        id = "castle"
        position = (36.238, 137.969)
        icon = DefaultMarkerIcon(label = "城")
        onClick { marker -> selectedMarker = marker }
    }

    Circle {
        center = (36.238, 137.969)
        radiusMeters = 300
        fillColor = "#3366ff33"
    }

    onMapClick { selectedMarker = null }

    if (selectedMarker != null) {
        InfoBubble {
            marker = selectedMarker
            content {
                **国宝** 松本城。[公式サイト](https://www.matsumoto-castle.jp/)
            }
        }
    }
}
```
````

Android で同じものを書くとこうなる（対応を確かめるための参考）:

```kotlin
var selectedMarker by remember { mutableStateOf<MarkerState?>(null) }
MapLibreMapView(
    state = rememberMapLibreMapViewState(
        cameraPosition = MapCameraPosition(position = GeoPoint(36.238, 137.969), zoom = 15.0),
    ),
    onMapClick = { selectedMarker = null },
) {
    Marker(
        id = "castle",
        position = GeoPoint(36.238, 137.969),
        icon = DefaultMarkerIcon(label = "城"),
        onClick = { selectedMarker = it },
    )
    Circle(center = GeoPoint(36.238, 137.969), radiusMeters = 300.0, fillColor = Color(0x333366FF))
    selectedMarker?.let { InfoBubble(marker = it) { Text("国宝 松本城") } }
}
```

## 置き場所

- Markdown のコードブロック ```` ```mapconductor ````。`.md` でも `.mdx` でも書ける。
- astro-sdk の integration（いま `tile-sw.js` を置いているもの）が remark プラグインを登録し、ビルド時に
  コードブロックを地図に変える。利用者が足すのは integration だけ。
- GitHub やエディタでは普通のコードブロックとして表示される（崩れない）。

## 要素（v1）

ルートは地図ビューを 1 つ。プロバイダは要素名で決まる（Android で `MapLibreMapView` を選ぶのと同じ）。

| 要素 | プロパティ（Android と同じ名前） | イベント |
|---|---|---|
| `MapLibreMapView`（他のプロバイダは Astro で対応したら足す） | `cameraPosition` ほか、いまの `<MapLibreMapView>` が受け取るもの | `onMapClick` / `onMapLongClick` / `onCameraMoveStart` / `onCameraMove` / `onCameraMoveEnd` / `onMapLoaded` |
| `Marker` | `id` `position` `zIndex` `clickable` `draggable` `icon` `animation` | `onClick` / `onDragStart` / `onDrag` / `onDragEnd` / `onAnimateStart` / `onAnimateEnd` |
| `Circle` | `id` `center` `radiusMeters` `strokeColor` `strokeWidth` `fillColor` `zIndex` `geodesic` `clickable` | `onClick` |
| `Polyline` | `id` `points`（または `bounds`） `strokeColor` `strokeWidth` `geodesic` `clickable` `zIndex` | `onClick` |
| `Polygon` | `id` `points` `holes`（または `bounds`） `strokeColor` `strokeWidth` `fillColor` `geodesic` `clickable` `zIndex` | `onClick` |
| `Rectangle` | `id` `bounds` `strokeColor` `strokeWidth` `fillColor` `clickable` `zIndex` | `onClick` |
| `GroundImage` | `id` `bounds` `imageUrl` `opacity` `tileSize` `clickable` | `onClick` |
| `RasterLayer` | `id` `source` `opacity` `visible` `zIndex` | — |
| `InfoBubble` | `marker` または `position`、`bubbleColor` `borderColor` `borderWidth` `contentPadding` `cornerRadius` `tailSize`、`content { … }` | — |

- `extra` は v1 では書けない（スクリプトで state に入れる）。
- 一括の要素（`Markers` など）と拡張（GeoJSON・KML・クラスタリングなど）は v1 に入れない。データを大量に
  載せるページはいまの部品とスクリプトで書く。
- `Marker` に `content`（吹き出し以外の中身）は無い。吹き出しの中身だけが Markdown。

## 値の書き方

| 型 | Android | DSL |
|---|---|---|
| 数 | `15.0` / `300` | `15` / `300` / `0.5` |
| 文字列 | `"castle"` | `"castle"` |
| 真偽 | `true` | `true` / `false` |
| なし | `null` | `null` |
| 座標 `GeoPoint` | `GeoPoint(36.238, 137.969)` | `(36.238, 137.969)`（緯度・経度の順。高度は 3 つめ） |
| 座標の列 | `listOf(p1, p2)` | `[(36.23, 137.96), (36.24, 137.97)]` |
| 範囲 `GeoRectBounds` | `GeoRectBounds(southWest = p1, northEast = p2)` | `GeoRectBounds(southWest = (…), northEast = (…))` |
| 色 | `Color(0x333366FF)` / `Color.Red` | `"#3366ff33"`（`#rrggbb` / `#rrggbbaa`） |
| 長さ `Dp` | `4.dp` | `4.dp` |
| 列挙 | `MarkerAnimation.Drop` | `MarkerAnimation.Drop` |
| 値のオブジェクト | `MapCameraPosition(position = …, zoom = 15.0)`、`DefaultMarkerIcon(label = "城")` | 同じ書き方（名前付き引数だけ） |
| state を渡す | `InfoBubble(marker = castleState)` | `marker = selectedMarker`（state を持つ var）または `marker = "castle"`（id） |

- 値のオブジェクト（`MapCameraPosition` / `DefaultMarkerIcon` / `GeoRectBounds` など）は、astro-sdk の codec が
  いまサーバからブラウザへ渡せるものと同じ範囲。引数名は Android と同じ。
- state が来るべき所に文字列を書いたら、その id の要素の state を指す（いまの `<InfoBubble marker="castle">` と同じ）。

## 文

| 文 | 書ける場所 | 例 |
|---|---|---|
| プロパティ | 要素のブロック | `position = (36.238, 137.969)` |
| 子の要素 | 地図ビューのブロック、`if` の中 | `Marker { … }` |
| `var` | 地図ビューのブロックの先頭側（要素より前） | `var selectedMarker = null` |
| イベント | 要素・地図ビューのブロック | `onClick { marker -> … }`（引数は省略可） |
| 代入 | イベントの中 | `selectedMarker = marker` / `marker.position = point` |
| `if` / `else` | 地図ビューのブロック、イベントの中 | `if (selectedMarker != null) { … } else { … }` |

文は 1 行に 1 つ（Kotlin と同じく改行で区切る）。ブロックは `{ }`。コメントは `//`。

式で書けるのは、値・var の参照・プロパティの参照（`marker.position`）・`==` / `!=` だけ。

**入れないもの**: ループ、関数、計算（`+` など）、文字列の連結、JavaScript の埋め込み。
これらが要るページは、いまの部品と `<script>` で書く。

## 評価の規則

Compose の content と同じ考え方。

1. **`var` は `remember { mutableStateOf(…) }` と同じ。** 地図ビューが生きている間だけ値を持つ。
2. **イベントで `var` が変わったら、地図ビューのブロックを最初から評価し直す。** イベント 1 回の中の変更は
   まとめて 1 回だけ評価し直す。結果は js-sdk-core の `MapViewBinder` / `OwnedOverlays` に渡し、差だけ地図に
   反映する（同じ id は「写す」。iOS・Flutter と同じ「毎回全部を渡して差を取る」形）。
3. **ブロックに書いた値が正。** 評価し直すと、ブロックの値で state が上書きされる（Android で `Marker(position = …)`
   と書いたときと同じ）。動かしたいプロパティは `var` にする:
   ```
   var castlePosition = (36.238, 137.969)
   Marker {
       id = "castle"
       position = castlePosition
       draggable = true
       onDragEnd { marker -> castlePosition = marker.position }
   }
   ```
4. **`id` を書かない要素は、ブロックの中の位置で見分ける**（Compose が書いた位置で見分けるのと同じ）。
   `if` で出し入れするものや、イベントやスクリプトから指すものには `id` を書く。
5. **イベントの引数は Android の型と同じ。** `Marker` の `onClick` は MarkerState、`onMapClick` は座標。

## ビルドと実行

- **ビルド時**: remark プラグインがコードブロックを読み、文法の誤りや知らない名前があればビルドを止める
  （ファイル名・行・列と、近い名前の候補を出す）。`var` の初期値で 1 回評価し、その結果を `<mc-*>` 要素の
  HTML として出す。JavaScript が動く前から地図とマーカーが出る。
- **ブラウザ**: `var` もイベントも無いブロックは、いまの `<mc-*>` 要素だけで動く（追加のコードは読まない）。
  あるブロックは、構文木を属性で受け取った小さなインタプリタが、イベントのたびに評価し直す。
  **JavaScript として実行しない**ので、CMS など他の人が書いた Markdown を載せても任意のコードは動かない。
- **実行時の誤り**（`null` のプロパティを読んだ等）はコンソールに出し、そのイベントだけ捨てる。地図は止めない。

## スクリプトとの接点

- 要素の state は今まで通り `getMarkerState("castle")` などで取れる。
- `var` は `getMapScript("map").vars.selectedMarker` で読み書きできる。書いたら評価し直す。
- 地図ビューの `id` は `MapLibreMapView { id = "map" … }` で付ける（無ければ自動で付く）。

## 未決

- コードブロックの言語名（`mapconductor` / `map` / `mc`）。
- 座標に `GeoPoint(36.238, 137.969)` の書き方も許すか（Android と同じ見た目になるが、書き方が 2 つになる）。
- 色に Android の名前（`Color.Red`）も許すか。
- `content { … }` の中の Markdown の字下げの扱い（共通の字下げを取り除く規則）。
- `else if` を入れるか。
- 地図ビューの他のプロパティ（`mapDesignType`、UI 設定、カメラ制限など）を v1 にどこまで入れるか。
- 一括の要素・拡張を v2 でどう書くか（例: `GeoJSONLayer { source = "./route.geojson" }`）。
