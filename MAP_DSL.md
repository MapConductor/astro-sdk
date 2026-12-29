# 地図 DSL（案）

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
- astro-sdk の integration（いま `tile-sw.js` を置いているもの）が remark プラグインを登録し、ビルド時に
  コードブロックを地図に変える。利用者が足すのは integration だけ。
- GitHub やエディタでは通常のコードブロックとして表示される。地図が描画されなくても、地図の定義と本文が読める。

## 要素（v1）

ルートは地図ビューを 1 つ。プロバイダは要素名で決まる（Android で `MapLibreMapView` を選ぶのと同じ）。

| 要素 | プロパティ（Android と同じ名前） | イベント |
|---|---|---|
| `MapLibreMapView`（他のプロバイダは Astro で対応したら足す） | `id` `cameraPosition`（その他は未決） | `onMapClick` / `onMapLongClick` / `onCameraMoveStart` / `onCameraMoveEnd` / `onMapLoaded` |
| `Marker` | `id` `position` `zIndex` `clickable` `draggable` `icon` `animation` | `onClick` / `onDragStart` / `onDrag` / `onDragEnd` / `onAnimateStart` / `onAnimateEnd` |
| `Circle` | `id` `center` `radiusMeters` `strokeColor` `strokeWidth` `fillColor` `zIndex` `geodesic` `clickable` | `onClick` |
| `Polyline` | `id` `points`（または `bounds`） `strokeColor` `strokeWidth` `geodesic` `clickable` `zIndex` | `onClick` |
| `Polygon` | `id` `points` `holes`（または `bounds`） `strokeColor` `strokeWidth` `fillColor` `geodesic` `clickable` `zIndex` | `onClick` |
| `Rectangle` | `id` `bounds` `strokeColor` `strokeWidth` `fillColor` `clickable` `zIndex` | `onClick` |
| `GroundImage` | `id` `bounds` `imageUrl` `opacity` `clickable` | `onClick` |
| `RasterLayer` | `id` `source` `opacity` `visible` `zIndex` | — |
| `InfoBubble` | `marker` または `position`、`content { … }` | — |

- `extra` は v1 では書けない（スクリプトで state に入れる）。
- 一括の要素（`Markers` など）と拡張（GeoJSON・KML・クラスタリングなど）は v1 に入れない。データを大量に
  載せるページはいまの部品とスクリプトで書く。
- `Marker` に `content`（吹き出し以外の中身）は無い。吹き出しの中身だけが Markdown。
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
  表などの拡張記法は、親ドキュメントの Markdown 処理設定に合わせられることを目指す。
- カスタムのリッチテキスト文法や、本文中の変数展開・JavaScript・MDX コンポーネントは v1 では導入しない。
- リンクや画像の相対パスは、地図を記述している Markdown ドキュメントと同じ基準で解決する方針。
  Astro のアセット処理との整合性は実装時に検証する。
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
| 座標 `GeoPoint` | `GeoPoint(36.238, 137.969)` | `(36.238, 137.969)`（緯度・経度の順。高度は 3 つめ） |
| 座標の列 | `listOf(p1, p2)` | `[(36.23, 137.96), (36.24, 137.97)]` |
| 範囲 `GeoRectBounds` | `GeoRectBounds(southWest = p1, northEast = p2)` | `GeoRectBounds(southWest = (…), northEast = (…))` |
| 色 | `Color(0x333366FF)` / `Color.Red` | `"#3366ff33"`（`#rrggbb` / `#rrggbbaa`） |
| 長さ `Dp` | `4.dp` | `4.dp` |
| 列挙 | `MarkerAnimation.Drop` | `MarkerAnimation.Drop` |
| タイルの出どころ `RasterLayerSource` | `RasterLayerSource.UrlTemplate(template = "https://…/{z}/{x}/{y}.png", tileSize = 256)` | 同じ書き方。`UrlTemplate(template, tileSize, minZoom, maxZoom, scheme)` / `TileJson(url)` / `ArcGisService(serviceUrl)`。`scheme` は `TileScheme.XYZ` / `TileScheme.TMS` |
| 値のオブジェクト | `MapCameraPosition(position = …, zoom = 15.0)`、`DefaultMarkerIcon(label = "城")` | 同じ書き方（名前付き引数だけ） |
| state を渡す | `InfoBubble(marker = castleState)` | `marker = selectedMarker`（state を持つ var）または `marker = "castle"`（id） |

- 値のオブジェクト（`MapCameraPosition` / `DefaultMarkerIcon` / `GeoRectBounds` など）は、astro-sdk の codec が
  いまサーバからブラウザへ渡せるものと同じ範囲。引数名は Android と同じ。
- `RasterLayerSource.UrlTemplate` の `tileSize` は描画の内部設定ではなく、タイルの出どころが決める値（配信されるタイルの大きさ）なので書ける。`attributionRules` は v1 では書けない（帰属表示の書き方は未決）。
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
  アクセスを許可しない。InfoBubble の Markdown も HTML・URL の扱いを検証し、CMS 等の信頼できない入力から
  任意コードが実行されないようにする（HTML の許可範囲・サニタイズ方針は実装時に確定する）。
- **実行時の誤り**（`null` のプロパティを読んだ等）はコンソールに出し、そのイベントの残りの処理を中断する。
  地図は止めない。誤りの前に行われた代入は取り消さず、そのあと 1 回だけ評価し直す（Kotlin でラムダの途中で例外が
  起きたときと同じ。取り消しの仕組みは持たない）。

## スクリプトとの接点

- 要素の state は今まで通り `getMarkerState("castle")` などで取れる。
- `var` は `getMapScript("map").vars.selectedMarker` で読み書きできる。書いたら評価し直す。
- 地図ビューの `id` は `MapLibreMapView { id = "map" … }` で付ける（無ければ自動で付く）。

## 未決

- コードブロックの言語名（`mapconductor` / `map` / `mc`）。
- 座標に `GeoPoint(36.238, 137.969)` の書き方も許すか（Android と同じ見た目になるが、書き方が 2 つになる）。
- 色に Android の名前（`Color.Red`）も許すか。
- InfoBubble の本文での Markdown 拡張、相対リンク・画像パス、HTML・URL のサニタイズ方針。
- `else if` を入れるか。
- `RasterLayer` の帰属表示（`attributionRules`）の書き方。
- 地図ビューの他のプロパティ（`mapDesignType`、UI 設定、カメラ制限など）を v1 にどこまで入れるか。
- 一括の要素・拡張を v2 でどう書くか（例: `GeoJSONLayer { source = "./route.geojson" }`）。
