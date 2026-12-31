# 地図 DSL（案）


> 言語そのもの（読み取り・要素の定義・ビルド時のチェック・評価・吹き出しの Markdown）は 2026-12-31 に
> `@mapconductor/js-map-dsl`（サブモジュール `js-map-dsl/`）へ移した。docusaurus-sdk と共有する。
> astro-sdk に残るのは、ブロックを Custom Elements の HTML に書く部分（`src/dsl/remark.ts`）、配信（integration）、ブラウザのインタプリタ（`src/client/dsl.ts`）。
Markdown の中に地図を書くための記法。2026-12-29 に方向を合意し、議論を踏まえて更新した**文法の案**（未実装）。
決まったら「未決」を消し、実装の進捗をここに足す。

## 目的と原則

### 「地図という文章」を書く

Markdown や Astro を使う目的は、情報を文章として残すことにある。地図も文章と同じように、ドキュメントを構成する
表現要素の一つとして `.md` の中に書けるようにする。

- **この DSL は地図アプリケーションを作るためではなく、文章の中に「地図という文章」を書くための記法である。**
  Mermaid が図をドキュメントの一部にするのと同じ位置付けを目指す。
- 地図を表示できない環境でも、ソースを読めば何を伝えようとしているか分かることを重視する。
- 既存の MapConductor SDK の全機能を再現することは目指さない。Markdown が HTML の完全な代替ではないように、
  地図 DSL も SDK の完全な代替ではない。KML のように詳細な設定を多数の入れ子にして表現する方式は採らない。
- InfoBubble の内容を Markdown で書けることを、この DSL の中心的な機能の一つとする。地図中の場所と説明文・写真・
  リンク等を結び付け、地図を読み進める体験を作る。独自のリッチテキスト記法は設けない。
- インタラクションは地図を読み、情報を理解するために必要な範囲にとどめる。状態と条件によって表示を宣言し、
  `show()` / `hide()` のような専用命令を増やさない。

### MapConductor らしさ

- MapConductor の売りは「どのプラットフォームでも文法が同じ」こと。この DSL は
  **「Android に DSL があったらこう書く」**を写したもので、Kotlin・Swift・TypeScript などに並ぶ言語版として扱う。
  現時点では Android SDK 自体にこの DSL を搭載する予定はなく、文法を設計する上での基準とする。
  - **要素名・プロパティ名・イベント名は Android と同じ。** 違うのは値の書き方と記号だけ
    （Swift 版・TS 版と同じ規則）。InfoBubble の本文はホスト環境に合わせて Markdown とする。
  - Android に無い短縮形は入れない（ASTRO_PORT.md の 2026-12-19 の決定と同じ）。イベントも `onClick { … }` のように
    Android と同じ名前を使い、`@click` には置き換えない方針とする。
- いまの `.astro` コンポーネント（`<MapLibreMapView>` / `<Marker>` …）は残す。DSL は入口を 1 つ足すだけで、
  中では同じ `<mc-*>` 要素と `js-for-*` を使う。DSL の範囲を超える処理は既存コンポーネントとスクリプトで記述する。

### 機能を選ぶ基準

| 種類 | 方針 |
|---|---|
| 地理的な情報・表現（位置、形状、地図デザイン、線・面の色分け等） | DSL で定義する |
| 情報を読むためのインタラクション（選択、InfoBubble 等） | 必要最小限に対応する |
| UI の装飾（吹き出しの色、余白、枠、角丸、尾の形等） | Astro 側のテーマや CSS、SDK の既定値に委ねる |
| レンダリングの内部設定（`tileSize` 等） | SDK に委ねる |
| 複雑なアプリケーションロジック | 既存の Astro コンポーネントとスクリプトに委ねる |

色は一律に除外しない。地図の線や面の色は、経路や領域を区別するなど地理的な情報を伝えるための表現だからである。
文章の装飾やレンダリングの調整を目的とする設定とは区別する。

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
                ## 松本城

                天守は**国宝**に指定されています。

                [公式サイト](https://www.matsumoto-castle.jp/)
            }
        }
    }
}
```
````

Android で同じ地図と選択処理を書くとこうなる（対応を確かめるための参考。本文の Markdown 表現は Astro 側の特徴）:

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
  言語名は `map` にしない。他のプラグインが同じような記法を作ったときに衝突しないよう、製品名にする（2026-12-29 決定）。
- astro-sdk の integration（いま `tile-sw.js` を置いているもの）が remark プラグインを登録し、ビルド時に
  コードブロックを地図に変える。利用者が足すのは integration だけ。
- GitHub やエディタでは通常のコードブロックとして表示される。地図が描画されなくても、地図の定義と本文が読める。

## 要素（v1）

ルートは地図ビューを 1 つ。プロバイダは要素名で決まる（Android で `MapLibreMapView` を選ぶのと同じ）。

| 要素 | プロパティ（Android と同じ名前） | イベント |
|---|---|---|
| `MapLibreMapView` / `MapLibreMapView2D`、`ArcGISMapView`（3D）/ `ArcGISMapView2D`、`GoogleMapView(2D)`、`MapboxMapView(2D)`、`HereMapView`、`TomTomMapView(2D)`、`MapTilerMapView(2D)`、`LongdoMapView(2D)`、`AzureMapsMapView`、`MapKitMapView`、`LeafletMapView`、`OpenLayersMapView`、`DeckGLMapView`、`CesiumMapView`（2026-12-31。名前とデザインの名前空間は Android にあるものは Android の名前: `MapboxMapDesign`、`TomTomMapDesign`。キーは `envParams` の `PUBLIC_…`） | `id` `cameraPosition` `mapDesign`（Android の `rememberMapLibreMapViewState(mapDesign = …, cameraPosition = …)` の引数と同じ名前） | `onMapClick` / `onMapLongClick` / `onCameraMoveStart` / `onCameraMoveEnd` / `onMapLoaded` |
| `Marker` | `id` `position` `zIndex` `clickable` `draggable` `icon` `animation` `extra { … }` | `onClick` / `onDragStart` / `onDrag` / `onDragEnd` / `onAnimateStart` / `onAnimateEnd` |
| `Markers` | `id` `source`（ファイル） `icon` `zIndex` `clickable` `draggable`（読み込んだマーカー全部に付く） | `onClick` / `onDragStart` / `onDrag` / `onDragEnd`（そのマーカーの `MarkerState` を渡す） |
| `Circle` | `id` `center` `radiusMeters` `strokeColor` `strokeWidth` `fillColor` `zIndex` `geodesic` `clickable` | `onClick { event -> }` |
| `Polyline` | `id` `points`（または `bounds`） `strokeColor` `strokeWidth` `geodesic` `clickable` `zIndex` | `onClick { event -> }` |
| `Polygon` | `id` `points` `holes`（または `bounds`） `strokeColor` `strokeWidth` `fillColor` `geodesic` `clickable` `zIndex` | `onClick { event -> }` |
| `Rectangle` | `id` `bounds` `strokeColor` `strokeWidth` `fillColor` `clickable` `zIndex` | `onClick { event -> }` |
| `GroundImage` | `id` `bounds` `imageUrl`（ファイル: 相対パスはドキュメントから） `opacity` `clickable` | `onClick { event -> }` |
| `RasterLayer` | `id` `source` `opacity` `visible` `zIndex` | — |
| `InfoBubble` | `marker` または `position`、`content { … }` | — |
| `ResetButton` | `position`（`"right top"` など横と縦の 2 語。既定 `"right top"`） `label`（ツールチップと読み上げ名。既定 `"Reset the map"`） | — |

- 図形の `onClick` は Android と同じく `PolylineEvent` などを渡す（2026-12-30）: `event.clicked` が押した場所、
  `event.state` が押された図形（`event.state.id`）。マーカーの `onClick` は Android と同じく `MarkerState` をそのまま渡す。
- `DefaultMarkerIcon` の `labelPosition`（`"left top"` など、横と縦の 2 語）も書ける。
- 画像のアイコンは Android と同じ `ImageIcon(imageUrl, iconSize = 48.dp, scale, anchor = Offset(0.5, 1.0), infoAnchor, label, labelTextColor, labelStrokeColor, labelPosition)`（2026-12-31）。
  `imageUrl` は `GroundImage` と同じファイル: 相対パスはドキュメントから解決してビルドが配信し、`https://` はそのまま（CORS で許可された画像だけ描ける）。
  `var` や handler の中でも文字列で直に書く（ビルドが配信するファイルを知るため）。画像は `iconSize` の正方形に描かれる。
  `labelTextSize` / `labelTypeFace` / `debug` は公開しない。Android の `Drawable` を渡す形は無い。
- `extra`（2026-12-31 決定）: Android の `extra: Serializable?`。`extra { name = "…" }` のブロックで書く
  （`name = value` の行、中に `name { … }` で入れ子）。値は文字列・数・true/false・null・リスト・入れ子。色と座標は
  文字列と `{ latitude, longitude }` になる。`marker.extra.name` で読め、吹き出しでは `{{ selected.extra.name }}`。
  無い名前は null（吹き出しでは何も出ない）。`mapOf("a" to …)` の形は取らない（文書を書く人に読みにくい）。
- `Markers`（2026-12-31 決定）: Android の `Markers(states)` の、状態をファイルから読む形。クラスタリングが要るほどの数を
  `Marker { … }` で並べるのは現実的でないため。`MarkerClusterGroup` の中にも地図の直下にも置ける。
  - `source` は `GeoJSONLayer` と同じファイル（astro は相対パス可、docusaurus は `static/` のサイトのパス）。形式は拡張子で決める:
    `.geojson`（`Point`・`MultiPoint`。`properties` が extra、地物の `id` が id）、`.csv`（1 行目が列名。`latitude`・`longitude`
    の列、`lat`・`lng` / `lon` / `long` も可。ほかの列が extra。数として書かれたセルは数、`012` は文字列のまま）、
    `.json`（オブジェクトの配列。CSV と同じ項目名、または `position: { latitude, longitude }`）。
  - `id` の項目があればそれがマーカーの id（`InfoBubble { marker = "…" }` で名指しできる）。無ければ要素の id と行番号。
    位置の無い行は読み飛ばし、件数を console に出す。
  - 読むのは js-map-dsl の `parseMarkerData`（両サイト共通）。astro は `<mc-markers>` が `params.source` を fetch する
    （script の子が無いとき）。イベントは要素の `handlers` に渡し、各 state に付ける。docusaurus は react-sdk の `<Markers states>`。
  - 要素の定義の `stateKind: 'Marker'`: イベントが渡すのは要素自身でなく 1 つのマーカーの state（handler で `marker.extra` が読める）。
  - ファイルは 1 度だけ読む（`liveParams: false`: プロパティが変わったら要素を作り直す）。
- 拡張（GeoJSON・KML・クラスタリングなど）の要素は、各拡張パッケージが持つ（「拡張パッケージ」の節）。
- `Marker` に `content`（吹き出し以外の中身）は無い。吹き出しの中身だけが Markdown。
- ArcGIS の地図ビュー（`@mapconductor/astro-for-arcgis`、2026-12-31）は API キーを Markdown に書かない。地図ビューの定義の `envParams`
  （`{ apiKey: 'PUBLIC_ARCGIS_API_KEY' }`）により、ビルドがサイトの `.env` / `.env.local` / `.env.<mode>` / 環境変数から読み、地図の params に入れる。
  読むのは `PUBLIC_` の変数だけ（ブラウザに届く値。ArcGIS の Web 地図ではキーはどのみちブラウザに届くので、配信元の制限で守る）。
  デザインは `ArcGISDesign.Streets` など。
- `ResetButton`（2026-12-31）は Android に無い要素。文書の中の地図は読む人の操作で書いた状態から変わるので、戻す手段を置く。
  地図の上に丸い矢印のボタンを出し、押すと地図ビューの `reset()` を呼ぶ: 最初のカメラとデザインに戻し、`mc-reset` イベントを送る。
  インタプリタはそれを受けて全 `var` を宣言の値に戻して描き直す（描き直しは全要素に params を渡し直すので、ドラッグしたマーカーも戻る）。
  `showReset = true` のような地図ビューの設定にしなかったのは、プロバイダの既定 UI（ArcGIS は左上のズームなど）と重ならない場所を文書が選べるようにするため。
  下の段は帰属表示の行の上に置く。`<script>` で足したものは、ページが `mc-reset` を受けて自分で戻す。
- 地図ビューの設定は v1 では `cameraPosition` と `mapDesign`（例: `MapLibreDesign.OsmBrightJa`）だけ（2026-12-29 決定）。UI 設定・カメラ制限・タイリングなどは入れない。`mapDesign` も `cameraPosition` と同じく初期値で、評価し直しても当て直さない。
- InfoBubble の `contentPadding` / `cornerRadius` / `tailSize` は DSL では公開しない。同じ原則により、
  `bubbleColor` / `borderColor` / `borderWidth` も公開せず、装飾はホスト側に委ねる。
- `GroundImage` の `tileSize` は公開しない。
- 地図ビューの `onCameraMove` は入れない。カメラが動く間 1 秒に約 60 回呼ばれ、そこで `var` に代入すると毎フレーム評価し直すことになる。地図を読むための操作にも当たらない。動き終わりの `onCameraMoveEnd` を使う。
- `animation`（`MarkerAnimation.Drop` / `MarkerAnimation.Bounce`）と `onAnimateStart` / `onAnimateEnd` は v1 に入れる。場所に目を向けさせる表現として使え、実装も SDK の既存の仕組みに渡すだけで済む。

## InfoBubble と Markdown

InfoBubble は地図上の場所に文章を結び付ける手段であり、単なる UI の吹き出し以上の意味を持つ。
位置や対象のマーカーは MapConductor の文法で指定し、本文は Markdown で記述する。

```mapconductor
MapLibreMapView {
    cameraPosition = MapCameraPosition(position = (36.238, 137.969), zoom = 15)

    Marker {
        id = "castle"
        position = (36.238, 137.969)
        icon = DefaultMarkerIcon(label = "城")
    }

    InfoBubble {
        marker = "castle"
        content {
            ## 松本城

            天守は**国宝**に指定されています。

            ![松本城](./images/castle.jpg)

            - 所在地：長野県松本市
            - [公式サイト](https://www.matsumoto-castle.jp/)
        }
    }
}
```

上記の画像パスは Markdown ファイルと一緒に画像を配置する場合の例。

- `content { … }` 内は DSL の式や文としてではなく、Markdown の本文として扱う。ここでは `//` を DSL コメントとして解釈しない。
- 見出し、段落、強調、リスト、リンク、画像、コードなどの既存の Markdown 表現を利用できるようにする。
  表などの拡張記法は、親ドキュメントの Markdown 処理設定（Astro の `markdown` 設定、GFM など）がそのまま効く範囲で対応する。
  無理に独自対応はしない（2026-12-29 決定）。
- **本文は Markdown で書く**（2026-12-29 決定）。HTML や CSS を扱い始めると「地図という文章」から外れるため。
  カスタムのリッチテキスト文法や、JavaScript・MDX コンポーネントも入れない。
- **本文に値を出す `{{ … }}`**（2026-12-30 決定）: `{{ quake.properties.mag }}` のように、`var` か、そこから `.` で
  たどったプロパティだけを書ける。値を文字として差し込むだけで、計算・関数・条件は書けない（`{{ a + 1 }}` は
  ビルドが止まる。`var` でない名前も止まる）。
  - 地物を押して中身を読むのは地図らしい使い方なので入れた。押した地物は `onClick` で `var` に入れておく。
  - 表示は文字・数・真偽値。座標は「緯度, 経度」。`null` や、途中が `null` のときは何も出さない。
  - コード（`` `{{ x }}` `` やコードブロック）の中はそのまま表示する。リンクの URL の中には書けない（文字の所だけ）。
  - ビルドは `<span data-mc-value="…">` に最初の値を入れて書き出し、インタプリタは評価し直すたびに書き直す。
- **HTML は GitHub が README で表示するものだけ通す**（2026-12-30 決定。GitHub のサニタイズの許可リストに合わせる）。
  - 通るタグ: `<br>` `<img>` `<picture>` `<source>` `<details>` `<summary>` `<kbd>` `<sup>` `<sub>` `<ins>` `<del>`
    `<s>` `<mark>` `<small>` `<abbr>` `<ruby>` `<rt>` `<rp>` `<dl>` `<dt>` `<dd>` `<table>` 一式、`<div>` `<span>` `<p>`
    見出し・リストなど（全部は `astro-sdk/src/dsl/html.ts` の `ALLOWED_ELEMENTS`）。
  - それ以外のタグは消して中の文字を残す。`<script>` `<style>` `<iframe>` などは中身ごと消す。
  - 属性も GitHub の許可リスト（`width` `height` `align` `alt` `title` …）。`style` `class` `id` `on…` は消える。
    `name` には GitHub と同じく `user-content-` を付ける（`document` のプロパティを隠させないため）。
  - タグは吹き出し全体で閉じ合わせる。余分な `</div>` は捨て、開いたままのものは最後に閉じるので、
    吹き出しの外の要素を閉じることはできない。
  - `<img>` の相対パスは Markdown の画像と同じくドキュメントの場所から解決し、最適化する（`width` などは引き継ぐ）。
- リンクと画像の URL は `http:` / `https:` / `mailto:` と相対パスだけを通す（画像は `mailto:` も不可）。`javascript:` などそれ以外は、リンクにせず文字として表示する。HTML の `href` / `src` も同じ（属性だけ消える）。
- 画像の相対パスは、地図を書いた Markdown ドキュメントのあるディレクトリから解決する（2026-12-29 決定）。本文は
  Astro の Markdown 処理にそのまま渡すので、本文の外の画像と同じ扱い（最適化を含む）になる。
- 本文と吹き出しの装飾はサイトのテーマ、CSS、および SDK の既定値に委ねる。
- Markdown の構造と意図した改行を保持する。
- **本文の終わり**: `content {` の行と同じ字下げで `}` だけが書かれた行が来たら、そこで本文が終わる。本文の中の `{` / `}` や、深い字下げの `}` は本文の一部として扱う。
- **字下げ**: 本文の各行から、終わりの `}` の行の字下げ＋ 4 文字分（1 段）を取り除く。それより浅い行は、あるだけ取り除く。
- **本文にコードブロックを書くとき**: 外側の ```` ```mapconductor ```` と同じ 3 つのバッククォートを本文で使うと、外側のブロックがそこで閉じる（DSL ではなく Markdown の仕様）。本文にコードブロックを書くときは、外側を 4 つ以上のバッククォート（```` ````mapconductor ````）で囲む。

## 値の書き方

| 型 | Android | DSL |
|---|---|---|
| 数 | `15.0` / `300` | `15` / `300` / `0.5` |
| 文字列 | `"castle"` | `"castle"` |
| 真偽 | `true` | `true` / `false` |
| なし | `null` | `null` |
| 座標 `GeoPoint` | `GeoPoint(36.238, 137.969)` / `GeoPoint.fromLongLat(137.969, 36.238)` | `(36.238, 137.969)`（緯度・経度の順。高度は 3 つめ）。Android と同じ `GeoPoint(36.238, 137.969)`、`GeoPoint(latitude = 36.238, longitude = 137.969)`、`GeoPoint.fromLatLong(36.238, 137.969)`、`GeoPoint.fromLongLat(137.969, 36.238)`（経度・緯度の順）も書ける |
| 座標の列 | `listOf(p1, p2)` | `[(36.23, 137.96), (36.24, 137.97)]` |
| 範囲 `GeoRectBounds` | `GeoRectBounds(southWest = p1, northEast = p2)` | `GeoRectBounds(southWest = (…), northEast = (…))` |
| 色 | `Color(0x333366FF)` / `Color.Red` | `"#3366ff33"`（`#rrggbb` / `#rrggbbaa`）、または Android の名前 `Color.Red`（`Black` / `DarkGray` / `Gray` / `LightGray` / `White` / `Red` / `Green` / `Blue` / `Yellow` / `Cyan` / `Magenta` / `Transparent`） |
| 長さ `Dp` | `4.dp` | `4.dp` |
| 列挙 | `MarkerAnimation.Drop` | `MarkerAnimation.Drop` |
| タイルの出どころ `RasterLayerSource` | `RasterLayerSource.UrlTemplate(template = "https://…/{z}/{x}/{y}.png", tileSize = 256)` | 同じ書き方。`UrlTemplate(template, tileSize, minZoom, maxZoom, scheme)` / `TileJson(url)` / `ArcGisService(serviceUrl)`。`scheme` は `TileScheme.XYZ` / `TileScheme.TMS` |
| 値のオブジェクト | `MapCameraPosition(position = …, zoom = 15.0)`、`DefaultMarkerIcon(label = "城")` | 同じ書き方（名前付き引数だけ。`ImageIcon("./pin.png", …)` と `Offset(0.5, 1.0)` は先頭を位置で書ける） |
| state を渡す | `InfoBubble(marker = castleState)` | `marker = selectedMarker`（state を持つ var）または `marker = "castle"`（id） |

- `"#rrggbbaa"` は透明度が**最後**（CSS と同じ）。Android の `Color(0xAARRGGBB)` は透明度が先頭なので、写すときは並べ替える。
- 座標の書き方は複数あるが、どれも同じ `GeoPoint` になる。`(…, …)` はいつも緯度・経度の順。経度から書きたいときは `GeoPoint.fromLongLat` を使う。
- 値のオブジェクト（`MapCameraPosition` / `DefaultMarkerIcon` / `GeoRectBounds` など）は、astro-sdk の codec が
  いまサーバからブラウザへ渡せるものと同じ範囲。引数名は Android と同じ。
- `RasterLayerSource.UrlTemplate` の `tileSize` は描画の内部設定ではなく、タイルの出どころが決める値（配信されるタイルの大きさ）なので書ける。`attributionRules` は下の「帰属表示」を参照。
- state が来るべき所に文字列を書いたら、その id の要素の state を指す（いまの `<InfoBubble marker="castle">` と同じ）。

## 文

| 文 | 書ける場所 | 例 |
|---|---|---|
| プロパティ | 要素のブロック | `position = (36.238, 137.969)` |
| 子の要素 | 地図ビューのブロック、`if` の中 | `Marker { … }` |
| `var` | 地図ビューのブロックの先頭側（要素より前） | `var selectedMarker = null` |
| イベント | 要素・地図ビューのブロック | `onClick { marker -> … }`（引数は省略可） |
| 代入 | イベントの中 | `selectedMarker = marker` / `marker.position = point` |
| `if` / `else if` / `else` | 地図ビューのブロック、イベントの中 | `if (selected == "castle") { … } else if (selected != null) { … } else { … }` |

文は 1 行に 1 つ（Kotlin と同じく改行で区切る）。ブロックは `{ }`。コメントは `//`。
`onClick { marker -> selectedMarker = marker }` のような単一文のインラインブロックも許す。
この規則は `content { … }` の Markdown 本文には適用しない。

式で書けるのは、値・var の参照・プロパティの参照（`marker.position`）・`==` / `!=` だけ。

**入れないもの**: ループ、ユーザー定義の関数、任意の関数・メソッド呼び出し、計算（`+` など）、文字列の連結、
JavaScript の埋め込み、`show()` / `hide()` のような DSL 専用命令。値のオブジェクトの記述は上記の許可された型に限る。

InfoBubble の表示・非表示は `var` への代入と `if` によって、その要素が宣言されるかどうかで表現する。
ユースケースの追加に応じて DSL を汎用プログラミング言語へ拡張するのではなく、これらが要るページは、
いまの部品と `<script>` で書く。

## 評価の規則

Compose の content と同じ考え方。

1. **`var` は `remember { mutableStateOf(…) }` と同じ。** 地図ビューが生きている間だけ値を持つ。初期値は最初だけ評価し、再評価のたびに初期化しない。地図ごとにスコープを分ける。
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
4. **`id` を書かない要素は、構文木上の宣言位置で見分ける**（Compose が書いた位置で見分けるのと同じ）。
   評価結果内の並び順ではなく、宣言位置を基準とすることで `if` による挿入・削除で他の要素の ID がずれることを避ける。
   `if` で出し入れする要素は必要に応じて、イベントやスクリプトから ID で参照する要素には明示的に `id` を書く。
5. **イベントの引数は Android の型と同じ。** `Marker` の `onClick` は MarkerState、`onMapClick` は座標。
6. **`cameraPosition` は初期値だけ。** Android でも `rememberMapLibreMapViewState(cameraPosition = …)` に渡す初期値で、描き直しのたびに当て直されない。DSL も最初の評価でだけ使い、評価し直しても当て直さない。選択の切り替えなどでカメラが初期位置に戻ることはない。

また、イベントで State のプロパティを直接変更しても、次の再評価で宣言中の値によって上書きされる場合がある。
再評価後も変更を持続させる必要がある場合は、そのプロパティを `var` に結び付ける。

## ビルドと実行

- **ビルド時**: remark プラグインがコードブロックを読み、文法の誤りや知らない名前があればビルドを止める
  （ファイル名・行・列と、近い名前の候補を出す）。`var` の初期値で 1 回評価し、その結果を `<mc-*>` 要素の
  HTML として出す。JavaScript が動く前には地図の宣言・必要な HTML が存在するが、インタラクティブな地図の描画は
  ブラウザで SDK が初期化されてから行われる。
- **ブラウザ**: `var` もイベントも無いブロックは、いまの `<mc-*>` 要素だけで動く（追加のコードは読まない）。
  あるブロックは、構文木を属性で受け取った小さなインタプリタが、イベントのたびに評価し直す。
  DSL を **JavaScript として実行しない**。構文木を限定された命令・型・プロパティの範囲で評価する。
- **安全性**: 利用可能な値の型と読み書きできるプロパティを許可リストで管理し、任意のメソッドやプロトタイプへの
  アクセスを許可しない。InfoBubble の本文の HTML は GitHub の許可リストの分だけ、帰属表示は Markdown だけで
  HTML のタグは文字として表示し、URL は許可した種類だけを通す。CMS 等の信頼できない入力からも任意のコードは動かない。
- **実行時の誤り**（`null` のプロパティを読んだ等）はコンソールに出し、そのイベントの残りの処理を中断する。
  地図は止めない。誤りの前に行われた代入は取り消さず、そのあと 1 回だけ評価し直す（Kotlin でラムダの途中で例外が
  起きたときと同じ。取り消しの仕組みは持たない）。

## 帰属表示

タイルや画像の出典を示す帰属表示は、多くの配信元が利用条件として求める。「地図という文章」の出典なので、
装飾ではなく内容として DSL で書けるようにする。

```mapconductor
MapLibreMapView {
    RasterLayer {
        source = RasterLayerSource.UrlTemplate(
            template = "https://cyberjapandata.gsi.go.jp/xyz/std/{z}/{x}/{y}.png",
            tileSize = 256,
            attributionRules = [
                AttributionRule(attribution = "出典：[国土地理院](https://maps.gsi.go.jp/development/ichiran.html)"),
            ],
        )
    }
}
```

- **書き方は Android と同じ。** `RasterLayerSource.UrlTemplate` の `attributionRules` に `AttributionRule` の列を渡す。
  `AttributionRule` の引数も Android と同じ `attribution` / `minZoom` / `maxZoom` / `bounds`
  （そのズームと範囲が見えているときだけ出す）。
- **表示は SDK に任せる。** 地図の隅の帰属表示（`MapAttributionOverlay` と同じもの）に、見えている分が自動で並ぶ。
  ベースマップ自身の帰属表示（スタイルが持つもの）も今まで通り出る。DSL では位置・色・大きさを変えられない。
- **文字は Markdown の 1 行**（リンクと強調だけ）。HTML のタグは文字として表示する（吹き出しと違い、許可リストも無い）。
  いまの Web の帰属表示は文字列を HTML として描いている（React の `MapAttributionOverlay` は
  `dangerouslySetInnerHTML`）。DSL から渡すときはビルド時に Markdown を安全な HTML に変えてから渡し、
  書かれた HTML をそのまま流さない。
- 地図全体に付ける帰属表示（タイルの出どころに結び付かないもの）は v1 では入れない。出典の文章は地図の外の本文に書く。

## 拡張パッケージ（2026-12-30 決定）

```mapconductor
GeoJSONLayer {
    source = "./dsl-assets/dubai.geojson"
    fillColor = "#3bb2d07f"
    strokeColor = "#1d7082"
    strokeWidth = 2
}
```

- **定義は各パッケージが持つ。** core（astro-sdk）は文法・インタプリタ・値の型・見つけ方・ファイルの扱いだけを持ち、
  拡張の要素は知らない。パッケージは `./dsl` を公開し、default export で `DslModule`
  （`{ mapViews?, elements? }`）を出す。地図ビューのプロバイダ（astro-for-maplibre）も同じ形。
- **見つけ方**: プロジェクトの `package.json` の依存のうち、自分の `package.json` に
  `"mapconductor": { "dsl": "./dsl" }` と書いたパッケージ。利用者は astro.config に何も足さない。第三者の拡張も同じ。
  `mapconductor({ mapViews, elements })` で明示もできる。
- **定義はデータだけ**（要素名・タグ・ブラウザで読み込むモジュール・プロパティと型・イベント）。拡張の関数は評価中に
  動かない。プロパティの型は core の型から選び、足りなければ core に足す。ブラウザには、ブロックが使う拡張の定義
  （データ）だけを構文木と一緒に渡す。
- **名前は Android に揃える**（`GeoJSONLayer`、`KMLLayer`、`HeatmapOverlay`、`MarkerClusterGroup` …）。
  ただし `source` は DSL の名前: Android は解析済みの `features` を渡すが、文書は隣のファイル（か URL）を名指しする。
- 拡張が使う core の型:
  - `argb`: 色を Android の `Int` と同じ 0xAARRGGBB の数にする（書き方は他の色と同じ `"#rrggbbaa"` / `Color.Red`）。
  - `asset`: ファイル。文字列で直に書く（`var` は不可）。相対パスはドキュメントの場所から解決し、
    `/_mapconductor/<内容のハッシュ>/<名前>` として配る（dev はミドルウェア、ビルドは出力にコピー）。
    無いファイルはビルドが行番号つきで止まる。`http(s)://` と `/` で始まるパスはそのまま。
- params を一度だけ読む要素（拡張のレイヤーの多く）は定義に `liveParams: false` と書く。`var` で値が変わると、
  インタプリタは params を差し替えるのでなく要素を作り直す。
- **データレイヤーの `onClick`**（2026-12-30）: Android の `GeoJSONLayerState.onClick: (feature, position) -> Unit`
  と同じく引数は 2 つ（`onClick { feature, position -> … }`。Kotlin のラムダと同じく `a, b ->`）。
  - Android ではページが `onMapClick` から `layerState.processClick(...)` を呼び、どの地物にも当たらなかったときだけ
    地図のクリックとして扱う。DSL ではインタプリタがこれを代わりにする: 地図が押されたら上のレイヤーから順に
    当たり判定（10 px、サンプルと同じ）をし、当たればそのレイヤーの `onClick`、どれにも当たらなければ `onMapClick`。
  - 読めるのは `feature.id` と `feature.properties.<名前>`（文字・数・真偽値の属性）。Kotlin では
    `feature.properties["name"]` だが、DSL に添字の構文は無いので `.` で読む。
  - 要素の側は `processMapClick(point): boolean` を持ち、定義のイベントの型を `feature` にする。
- **子要素を持つ要素**（2026-12-30）: 定義の `children` に、中に置いてよい要素を書く（`MarkerClusterGroup` は `Marker`、
  `HeatmapOverlay` は `HeatmapPoint`）。中にも `if` が書ける。ビルドは要素を入れ子で書き出し（`display:contents`）、
  インタプリタも入れ子のまま足す・消す。`mapScope: true` の要素は子の地図スコープになる（`data-mc-map`、
  クラスタグループのコンポーネントと同じ）。
- いまある拡張の定義: `GeoJSONLayer` / `KMLLayer`（`source`、`onClick { feature, position -> }`）、
  `HeatmapOverlay { HeatmapPoint }`（多くの点は Android と同じく `HeatmapPoints { states = [HeatmapPointState(position = …, weight = …), …] }`）、`PMTilesRasterLayer` / `GeoPackageRasterLayer`（`url` はファイル、`attribution` は
  1 行の Markdown）、`VectorTileLayer`（`style` はスタイルのファイル）、`MarkerClusterGroup { Marker }`（値で渡せる
  設定だけ。`clusterIconProvider` などの関数は入れない。アイコンは下の `clusterIcons`）。
- **クラスタのアイコン**（`clusterIcons`、2026-12-31）: Android の `clusterIconProvider`（件数 → アイコンの関数）を
  値で書く。`clusterIcons = [ClusterIcon(minCount = 3, icon = ImageIcon("./s.png")), ClusterIcon(minCount = 8, icon = …)]`。
  件数以下で一番大きい `minCount` の `icon` を使い、件数をそのアイコンの `label` にする（ブロックが `label` を書いて
  いればそれが勝つ。`label = ""` で数を出さない）。どの `minCount` にも届かないまとまりは SDK の既定のアイコン。
  アイコンは件数ごとに 1 回だけ作る（画像の読み込みも 1 回）。選び方は js-map-dsl の `clusterIconProviderOf`。
- **スタイルのファイル**（`VectorTileLayer` の `style`、値の型 `style`、2026-12-30）: style.json をドキュメントの隣に
  置き、相対パスで書く。ビルドは style.json の中の相対の参照（`geopackage://./x.gpkg`、`pmtiles://./x.pmtiles`、
  ソースの `url` / `tiles` / `data`、`sprite`）をそのファイルの場所から解決して書き換え、書き換えた style を別の
  ファイルとして配る。`{z}` などのひな形と、`http(s)://`・`/` で始まるものはそのまま。style が名指しするファイル
  もビルドの出力にコピーする。
- **GeoPackage**: 画像タイルの表は `GeoPackageRasterLayer`（`astro-geopackage`、React の `GeoPackageRasterLayer`
  の移植）、地物の表は `VectorTileLayer` で `geopackage://` のソースを持つ style。`astro-vectortile` に React で
  入っていた GeoPackage 対応と `zIndex` を移植した。URL で渡された style は読んでから `geopackage://` を探す
  （`serveGeoPackages` は style の中身を見るため）。
- **`VectorTileLayer` の `onClick { feature, position -> }`**（2026-12-30、全プラットフォーム）: `geopackage://` の
  ソースの地物のうち、押した地点のもの。style のレイヤーを上から順に、表ごとに 1 回、GeoPackage の索引（R-tree）で
  地点のまわりだけを読んで当たり判定する（`visibility: none` は飛ばす。同じ表では後の行が上）。読みは非同期なので、
  地図のクリックは横取りせず（core の `addMapClickObserver`）、地図の `onMapClick` が先に呼ばれ、見つかったら
  `onClick` が呼ばれる。`feature.sourceLayer`（表の名前）・`feature.id`・`feature.properties` が読める。PMTiles や
  タイル URL のソースは押せない（地物を読む元が無い）。DSL のインタプリタは、自分でクリックを読む要素
  （`handlesMapClicks`）には要素の `onClick` を渡す。
- **Range**: GeoPackage と PMTiles はファイルの一部ずつを読む。dev のファイル配信は Range（206）と ETag に対応
  する。ビルドの出力は Astro（や配信先）のサーバーが返す。
- **ファイルとキャッシュ**: Astro は変わっていないコンテンツコレクションの項目を描き直さない。そのためビルドの途中で
  解決されないファイルがあるので、解決したファイルの一覧を Astro のキャッシュ（`mapconductor-assets.json`）にも残し、
  ビルドの最後に、出力したページが名指しするファイルだけを、内容のハッシュを確かめてからコピーする。

## スクリプトとの接点

- 要素の state は今まで通り `getMarkerState("castle")` などで取れる。
- `var` は `getMapScript("map").vars.selectedMarker` で読み書きできる。書いたら評価し直す。地図が動き出す前に走る
  スクリプトは `await whenMapScript("map")`。座標は `{ latitude, longitude }` で書き、読むと GeoPoint、マーカーは
  その state になる。
- 地図ビューの `id` は `MapLibreMapView { id = "map" … }` で付ける（無ければ自動で付く）。

## 実装（2026-12-29、v1 の試作）

| 場所 | 中身 |
|---|---|
| `astro-sdk/src/dsl/parse.ts` | 文字列 → 構文木。`content { … }` の本文は生のまま読む（終わりは `content` と同じ字下げの `}` だけの行） |
| `astro-sdk/src/dsl/schema.ts` | 書ける名前の一覧（要素・プロパティ・イベント・値のオブジェクト・定数）。Android の名前のまま |
| `astro-sdk/src/dsl/evaluate.ts` | ビルド時の検査（通らない分岐も含めて名前と、値が直書きのプロパティの型）・評価・イベント処理。ビルドとブラウザで同じもの |
| `astro-sdk/src/dsl/remark.ts` | コードブロック → 地図の HTML。Sätteri（Astro 7 の既定）と remark の両方に登録できる |
| `astro-sdk/src/client/dsl.ts` | ブラウザのインタプリタ。`var` かイベントのある地図だけで読み込む |
| `astro-sdk/src/integration.ts` | Markdown 処理への登録と、地図のあるページだけで要素を読み込むページスクリプト |
| `astro-for-maplibre/src/dsl.ts` | `MapLibreMapView` / `MapLibreMapView2D` と `MapLibreDesign.*` の定義。integration が自動で見つける |
| `astro-geojson/src/dsl.ts` | `GeoJSONLayer` の定義（拡張の最初の 1 本）。要素は `source` を fetch して解析する |

- **ビルド時**: 最初の状態の地図を、`.astro` コンポーネントと同じ `<mc-*>` 要素として出す。吹き出しの本文はページの
  Markdown 処理（Sätteri）で解析してから HTML を許可リストで絞り（`html.ts`）、URL を絞って差し込む。画像はページの他の画像と
  同じく Astro が処理する（相対パスはドキュメントの場所から、最適化つき）。
- **動きのある地図**: 構文木（吹き出しの本文は抜いたもの）と、すべての吹き出しの本文の `<template>` をページに置く。
  イベントで `var` が変わったら評価し直し、`<mc-*>` 要素を足す・消す・params を差し替える（要素の sync が state を
  更新する。差し替えのたびに版番号を変えるので、ブロックに書いた値が state を上書きする）。
- **動きのない地図**: 構文木もインタプリタも出さない。読み込むのは要素と地図だけ。
- 確認: `npm test --workspace @mapconductor/astro-sdk`（13 本）、`examples/basic/src/pages/dev/dsl.md`・`dsl-geojson.md` と
  `scripts/smoke-dsl.mjs`（24 項目: マーカーを押すと吹き出し、地図を押すと消える、カメラは戻らない、
  許可した HTML は描かれ、それ以外のタグ・属性・URL は消え、余分な閉じタグは吹き出しの外に出ない、
  危ないリンクは外れる、相対画像（Markdown と `<img>`）、帰属表示のリンク、動きのない地図に構文木が無い、GeoJSON のファイルが配られて描かれる、色が 0xAARRGGBB、
  `var` の変更で拡張の要素が作り直される、ポリゴンを押すとその位置に吹き出し・`feature.properties` が読める・
  穴と外はポリゴンのクリックにならない、console エラー 0）。

### 実装で分かったこと

- Astro 7 の既定の Markdown 処理は Sätteri（Rust）。remark プラグインは `@astrojs/markdown-remark` を入れないと
  動かないので、Sätteri の mdast プラグインとして登録する（`markdown.processor.options.mdastPlugins`）。
- integration は Vite のモジュールランナーで読み込まれ、フックの時点ではランナーが閉じている。プロバイダの
  `dsl` の読み込みは `mapconductor()` を呼んだ時点で、すべて同時に始める（1 つ目を待ってから 2 つ目を始めると、
  その間にランナーが閉じる）。Sätteri（ネイティブ）は Node の `import()` で読む。
- Astro はコンテンツコレクションの描画結果をキャッシュし、Markdown が変わらない限りプラグインのコードが変わっても
  描き直さない。キャッシュは dev が `.astro/data-store.json`、ビルドが `node_modules/.astro/data-store.json` と別の所に
  ある。DSL の処理を変えたあとに古い表示が出たら、両方を消してから確かめる。

## コードを見せる（`show-code`）

```` ```mapconductor show-code ```` と書くと、地図の下に、そのブロックのコード（```` ```mapconductor ```` で囲んだもの）を
ページのコードブロックとして載せる。説明書きやサンプルで、同じコードを地図用と表示用に 2 回書かずに済む。
表示するコードには `show-code` を付けない（読者が写して使う形にする）。

## サンプルアプリ（2026-12-30 決定）

`examples/basic` のサンプルは DSL だけで書く。操作パネル・大量データ・計算をするページは載せない（大量データは
GeoPackage などのファイルで渡す）。スクリプトと組み合わせる例は 2 本（three.js、スクリプトから `var` を書く）。

- 1 ページ 1 フォルダ: `src/content/samples/<ページ>/<言語>.md`。ページが名指しするファイル（GeoJSON・画像・
  `script.ts`）も同じフォルダに置き、言語で共有する。
- URL は `/<言語>/<ページ>/`。言語は日本語（`ja`、正）・英語（`en`）・ドイツ語（`de`）・中南米スペイン語
  （`es-419`）・タイ語（`th`）・ヒンディー語（`hi`）。全ページを 6 言語で書いてある（2027-01-01）。
  言語を足すときは `<言語>.md` を書いて `src/i18n/ui.ts` の `LANGUAGES` と UI の言葉を足す。まだ訳していない
  ページは日本語のページが出る（本文に `lang="ja"` を付ける）。
- 訳すのは文章と、地図の中の文字（マーカーのラベル・吹き出し）。コードの名前・座標・デザインはそのまま。
  データファイル（CSV・GeoPackage）は訳さない。KML は英語の欄（`name_en` など）を持ち、日本語以外のページはそれを読む。
- `script.ts` はそのページでだけ読み込む（Markdown の中の `<script>` は Astro がまとめないため）。
- 各ページの地図は `show-code` で、地図の下にコードを載せる。
- 確認: `scripts/smoke-samples.mjs`（全ページの地図が読み込まれ console エラーが無いことと、各ページの動き、コードの表示）。

## 未決

- `.mdx` での動作は未確認。コンテンツコレクションの `.md`（サンプルアプリ）では動く。
- 吹き出しの中身が地図の上端より高いと、上が切れる（いまの `<InfoBubble>` と同じ）。

## 保留

- `Circles` など、マーカー以外の一括の要素（2026-12-29 保留。マーカーは `Markers { source }` で対応、2026-12-31）。
