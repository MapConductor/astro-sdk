# Astro 版の方針

2026-12-19 に合意。数セッションにまたがる作業なので、ここを正とする。
進めたら「進捗」を更新すること。Vue 版の `vuejs-sdk/VUE_PORT.md` と同じ形で進める。

## 結論

- **方式 B**: `.astro` コンポーネントはタグと初期値を出力するだけ。地図を動かすのは
  フレームワーク非依存の Custom Element（`<mc-*>`）で、`js-for-*` を直接使う。
  React / Vue のアイランドは使わない。
- **文法は Android に揃える。** 名前も形も android-sdk（= react-for-* / vue-for-*）と同じにする。
  `latitude` / `longitude` / `zoom` / `title` を直接書く短縮形は**入れない**（2026-12-19 決定）。
- **実装は `js-for-*` を共有する。** Kotlin から書き起こさない。地図ロジックは `js-for-*` の 1 か所のまま。

## パッケージ名（2026-12-19 決定）

```
@mapconductor/js-sdk-core          共通（既存、submodule）
@mapconductor/js-for-<sdk>         プロバイダのフレームワーク非依存部分（既存、submodule）
@mapconductor/astro-sdk            js-sdk-react / js-sdk-vue に当たる層
                                   - .astro コンポーネント（Marker / Markers / Circle / Polyline /
                                     Polygon / Rectangle / GroundImage / RasterLayer / InfoBubble …）
                                   - Custom Element の基盤（スコープ、オーバーレイ要素、吹き出し配置）
                                   - state を取り出すクライアント API（getMarkerState など）
                                   - Astro integration（tile-sw.js の配置）
@mapconductor/astro-for-<sdk>      <XxxMapView>.astro + <mc-xxx-map-view> 要素だけ
                                   （最初は astro-for-maplibre）
```

拡張（geojson / kml / heatmap / marker-clustering / vectortile / pmtiles / icons）は
`astro-<拡張>` として後で足す。

## 書き方

```astro
---
import { MapLibreMapView } from "@mapconductor/astro-for-maplibre";
import { Marker, InfoBubble } from "@mapconductor/astro-sdk";

const matsumotoCastle = { latitude: 36.2387, longitude: 137.9690 };
---
<MapLibreMapView id="map" cameraPosition={{ position: matsumotoCastle, zoom: 15 }}>
  <Marker id="castle" position={matsumotoCastle} />
  <InfoBubble marker="castle">松本城</InfoBubble>
</MapLibreMapView>

<script>
  import { getMarkerState, getMapView } from "@mapconductor/astro-sdk/client";
  const castle = getMarkerState("castle");          // Android の MarkerState と同じ
  castle.onClick = () => { castle.position = /* … */ };
  getMapView("map").onMapClick = (point) => { /* … */ };
</script>
```

| Android / React / Vue | Astro |
|---|---|
| `rememberXxxMapViewState(cameraPosition = …)` | `<XxxMapView cameraPosition={…}>`（初期値）+ `getMapViewState(id)` |
| `MarkerState(position = …)` を content に | `<Marker id position>`、state は `getMarkerState(id)` |
| `Markers(states)` | `<Markers states>`（サーバ側の JSON）/ `getMarkers(id).states = […]` |
| `onClick = …` などのコールバック引数 | `<script>` で state / 要素のプロパティへ代入（`.astro` は関数を渡せない） |
| content のラムダ | 子要素。persist した地図には `<Marker map="id">` で外から載せる |
| `InfoBubble(marker) { … }` | `<InfoBubble marker="id">`。中身はサーバで描いた HTML |

## 拡張パッケージの作り（2026-12-19、astro-geojson で確定）

- `astro-<拡張>` = `js-<拡張>`（非依存の本体、submodule）+ `.astro` コンポーネント + `src/client.ts`（要素定義と
  `getXxx(id)`）。`src/index.ts` はコンポーネントと本体の re-export（サーバで読まれる）。
- 要素は `astro-sdk/client` の `MapLayerElement` を継承する（地図探し・afterMoves・deferDisconnect・別の地図への
  付け替えはそこで済む）。`attach(scope, map)` / `detach(scope, map)` だけ書く。
- 子要素（`<GeoJSONFeature>` など）は親要素をキーにした WeakMap のコレクタに入る（Vue の provide/inject）。
  `layer="id"` で外からも書ける。
- Vue が `watch` で拾っていた「ただの値の state」の変更は、`el.state = new XxxState(...)` の差し替えか
  `el.refresh()` で知らせる。コールバックは state のコンストラクタ引数なので、スクリプトで state を作って渡す。
- 静的なデータは frontmatter で読んで props で渡せる（GeoJSON 基本はスクリプト無し）。

## 守ること（spike で確認済み。どれも「黙って動かない」系）

- **`data-mc-map` はサーバ側で出す。** 子要素は親より先に昇格する。親の connectedCallback で付けると
  子が地図を見つけられない。スコープは host 要素をキーにした WeakMap で持つ（定義順に依存しない）。
- **地図の生成・子の登録・破棄はマイクロタスク後。** ClientRouter の persist は次ページの同じ id の
  複製を一瞬文書に入れてから本物と差し替える。同期で動くと空振りの地図を作り、外付けの子が
  複製のほうに登録される。
- **`transition:persist` は要素へ流す。** Astro コンポーネントには `data-astro-transition-persist`
  の prop として届くだけ。`data-*` の props は要素の属性として出力する。
- **persist した地図の子は前ページのまま。** ページ固有のオーバーレイは `map="id"` で外から載せる。
- **カメラ追従の再配置はマイクロタスクで。** rAF だとドラッグ中に 1 フレーム（約 15px）遅れる。
- **`tile-sw.js` を配信する。** 無いと大量マーカー（タイル描画）が黙って消える。integration で配置する。
- **ページの frontmatter と `<script>` の両方から読む `.ts` には npm パッケージの import を書かない。**
  書くと開発サーバでブラウザが一度そのページを開いたあと、全サンプルのサーバ描画が `FailedToLoadModuleSSR` で
  落ちる（ファイルを触るまで戻らない。Vite 内部での原因は未確認、import を外すと直る）。共有データは素の値だけにする。
- **`.astro` の属性に `{z}/{x}/{y}` を含む文字列や `${import.meta.env.BASE_URL}` のテンプレートを直接書かない。**
  開発サーバで全ページが 500（`FailedToLoadModuleSSR`）になる。ルートが全ページを eager に読むので 1 ページの
  不具合が全体を落とす。frontmatter で定数にしてから渡す。
- **サーバ側でプロバイダパッケージを import しない。** `.astro` の frontmatter は文字列だけを扱う。
- Vue 版の罠のうち引き継ぐもの: state を Proxy に包まない、公開型は明示型にする
  （api-surface を安定させる）、tsup の共有チャンクに公開型を入れない。

## 進捗

- [x] 0. 方針合意・パッケージ名決定（2026-12-19）
- [x] 1. spike（`astro/spike/`、MapLibre のみ、`scripts/smoke.mjs`）（2026-12-19）
       マークアップ → 地図・マーカー・吹き出し / `<script>` からの state 操作・コールバック /
       ドラッグ中の吹き出し追従 0px / 属性変更・要素削除 / persist で生成 1・破棄 0 /
       外付けマーカーのページ単位の出し入れ / 1 万本（SSR JSON）+ 10 万本（クライアント、投入 50〜65ms）。
       console エラー 0、型検査通過。
- [x] 3a. `astro-sdk` / `astro-for-maplibre` / `examples/basic`（4 ページ）を作成（2026-12-19、ローカルのみ・未 push）。
       - 要素: Marker(s) / Circle(s) / Polyline(s) / Polygon(s) / Rectangle(s) / GroundImage / RasterLayer /
         InfoBubble / InfoBubbleCustom。種類ごとの定義（create = Vue の XxxFromProps、sync = syncXxxState）
         1 つから単体と一括の要素を作る（`client/overlays.ts`）。
       - 地図の共通基底 `MapViewElement`（React / Vue のビューの effect 群を同じ順で）: カメラ / クリック /
         オーバーレイ配線 / 更新ハンドラ / 吹き出し配置 / マーカーアニメ層 / attribution / UI 設定 /
         MarkerRenderingSupport / mapStyle / カメラ制限 / タイリング設定。プロバイダは作る・壊すだけ。
       - codec（`codec.ts` / `values.ts`）: GeoPoint / GeoRectBounds / MapCameraPosition / アイコン 3 種 /
         各 State / MapLibreDesign をサーバからブラウザへ。サーバ側でコールバックが付いていたら黙って捨てずに throw。
       - クライアント API: getXxxState(id) / getXxxs(id).states / getMapView(id) / getMapViewState(id)。
       - integration: tile-sw.js を dev はミドルウェア、build は出力に置く。
       - `examples/basic/scripts/smoke.mjs` 13 項目: build（preview）と dev の両方で全 OK、console エラー 0。
         `astro check` は example / astro-sdk / astro-for-maplibre とも 0 件。
- [ ] 3b. 残り: Markers 等の追加進捗（onAddStart/Progress/End、Vue の AddProgress）、happy-dom テスト、
       公開 API の門番、地図の外の `<InfoBubble map>`（persist した地図へ移すと遷移で残骸が出る。設計が要る）。
- [ ] 4. `examples/basic` を React 版と同じ URL `/{provider}/{page}/{lang}` の全ページへ（段 1 進行中、2026-12-19）。
       - シェル: ヘッダ / サイドバー / SEO / イントロ / 全画面 / トースト / 6 言語、`/{provider}/{page}/{lang}` を全組み合わせ SSG
         （未移植は NotPortedPage、サイドバーに TODO）。データ・翻訳・CSS・画像は Vue 版からコピー。
       - 地図の使い回し: レイアウトにプロバイダごとの地図 1 枚（`transition:persist`）。ページのオーバーレイは
         `map={MAP_ID}` で地図の外に書く。`lib/samplePage.ts` がページ遷移ごとに地図を既定へ戻し（Vue の
         resetMapState + コールバック / 制限 / スタイル / タイリング設定の撤去）、初期カメラへ動かし、ページの
         `onSamplePage(id, setup)` を走らせ、離れるときに後片付けする。Vue / React は訪れたプロバイダの地図を全部
         隠して残すが、Astro は今のプロバイダの 1 枚だけ（プロバイダ切替で作り直す）。
       - SDK 側で足したもの: 一括要素の onAddStart / onAddProgress / onAddEnd（Vue の AddProgressTracker をコピー、
         コールバックは states を渡す前に設定する）、地図の外の `<InfoBubble map>`（要素は動かさず地図との位置の差を
         足して置く）、`getInfoBubble(id).marker = state`。
       - **段 1 完了（2026-12-19）: 28 ページ**（Map 9 / Marker 4 / Shape 9 / データ・オーバーレイ 6）。
         smoke は `scripts/smoke.mjs`（SDK 13）・`smoke-samples`（13）・`smoke-map`（57）・`smoke-marker`（45）・
         `smoke-shape`（43）・`smoke-data`（43）の計 214 項目が dev サーバで全 OK、`astro check` 0、build 544 ページ。
         smoke は開発サーバ（4393）に対して流す。HMR の再読込みで落ちることがあるので、他で編集中は流さない。
       - 段 1 で SDK に足したもの: 地図ができる前の moveCameraTo / mapDesignType を接続時に反映、ラスターの source
         変更で attribution を更新、`<InfoBubble>` の `position` setter、`cameraRestriction` の getter。
         example 側: ページ遷移で uiSettings も既定に戻す、初期カメラへの移動はページの処理を登録した後。
       - Hello Map（2026-12-19）: レイアウトの `variant="article"`（共有地図なし）。5 ステップのコードと解説 6 言語を
         Astro 向けに書き直し（ステップ 2 に integration の追加が入る）、コードはビルド時に Prism で色付け。
         `/` は React と同じく `/hello-map/en` へ。ステップ 5 のコードをそのまま `/dev/hello-step5` に置いて
         動くことを確認（`scripts/smoke-hellomap.mjs` 19 項目）。
       - 段 2・段 4（2026-12-19）: 吹き出し 4 本・Marker Icons・Three.js・拡張 10 本を移植。拡張パッケージ
         astro-geojson / astro-kml / astro-heatmap / astro-marker-clustering / astro-vectortile / astro-pmtiles を作成
         （js-* 本体 11 個を submodule で追加）。smoke: smoke-bubbles（75）・smoke-geojson（50）・smoke-cluster（38）・
         smoke-vector（68）。GBIF は `PUBLIC_MC_*` の環境変数（Vue の `VITE_MC_*`）、localhost ではプロキシが無く
         Vue と同じく "Failed to fetch"。
       - 残り: Camera Sync（複数プロバイダ、段 3 の後）。
- [ ] 5. Safari / Firefox で persist（moveBefore が無い経路）を確認。
- [ ] 6. 残り 14 プロバイダ、拡張、公開 API の門番、docs サイトのサンプル。
- [x] 7. 「当面の重複」を `js-sdk-core` へ移し、react / vue / astro を切り替える（VUE_PORT の 5 と同じ作業）。
       2026-12-19（MapConductor/parity の段 2a・2b、js-sdk-core#69・#70）。OwnedOverlays・AddProgressTracker・
       MarkerAnimationStore・MapViewScope・infoBubbleStyles・boundsRing・syncXxxState・吹き出しの配置・
       resolveMapAttributions は core から。MapViewElement の配線は core の MapViewBinder。InfoBubbleEntry は
       core のものを継承し、要素は `content` に入る（旧 `element`）。Astro の sync が点列・中心を値で比べていたのは
       core 側を揃えた。smoke（13・13・57・45・43・75・43）と astro check は全 OK。

## リポジトリ構成（2026-12-19 決定）

Vue 版と同じ形。親は **MapConductor/astro**（このディレクトリ、npm workspace）。
`astro-sdk` / `astro-for-<sdk>` はそれぞれ別リポジトリで submodule、`js-sdk-core` / `js-for-<sdk>` も
submodule で共有、`examples/` は親に直接置く。`spike/` は使い捨てなので親に入れない。

## 作業順（2026-12-19 決定、同日に変更）

Astro 版を先に作る。「当面の重複」（OwnedOverlays / MarkerAnimationStore / MapViewScope /
infoBubbleStyles / AddProgress の追跡部 / syncXxxState）は **いったん astro-sdk にコピー**し、
React / Vue / Astro の 3 つが揃ってから `js-sdk-core` へまとめて移す（2026-12-19 に移し終えた。進捗 7）。
以後、フレームワーク非依存の部品は astro-sdk に写さず js-sdk-core に置く。

## 既知の問題

- 大量ポリゴン（Boston の City parcels 約 10 万）のページを離れたあともポリゴンタイルの要求が続き、次のページの
  タイル層が数秒遅れて出る。72 万円（antenna-horizons）のページを離れるとき、同じタブで長時間回したテストが固まった。
  後片付けのコストとみられる（未調査）。
- post-office は `markerTilingOptions`（関数を含み、地図の生成時にしか読まれない）のため専用の地図を重ねている
  （React / Vue も専用の地図）。street-tree は共有地図なので React / Vue と同じく適用されない。

- **共有本体（js-sdk-core / js-for-maplibre）の不具合の疑い**: `new ImageIcon(url)` の画像が、マーカー追加の途中で
  読み込みを終えると、そのマーカーが描き直されない（debug 枠だけ出る）。data: URL で再現、HTTP で 1.5 秒遅らせると
  出ない。同じ hash のアイコンでの更新でも直らず、`icon = null` → `icon = icon` で直る。Vue の example は描き直しの
  タイミングの違いで出ていないだけとみられる。Marker Icons のページは `ImageIcon.onceImageSettled`（@internal）で
  画像の読み込みを先に済ませて回避。React / Vue と共有の本体なので、直すかどうかはユーザー判断（2026-12-19 報告）。

- **共有本体の既存問題（Vue の example でも同じ、2026-12-19 報告）**:
  - `applyStyleMutations` は `isStyleLoaded()` が false だと何もせず、StyleMutationStore は style 読込済みの
    `styledata` を待つが、MapLibre はタイル読込中にそれを送らない。スタイル調整の初期プリセットや、読込中に
    押したプリセットが捨てられる。直すなら core か各プロバイダの配線（`idle` で再適用など）。
  - MapLibre の `VectorStyleAsDesign` は `urlOf` 無しで登録しているので、名前付きデザイン（osm-bright-ja 等）では
    「地図自身のスタイルを調整」が「ベクタースタイルを描いていない」になる（vue / react-for-maplibre も同じ）。
- 拡張が使う `astro-sdk` の口: `MapLayerElement`、`withMapController(map, wire)`（`mapController` + `mc-map-ready`）。

## 未決
- Custom Element の基盤を `astro-sdk` から別パッケージ（素の HTML 向け）に分けるか。当面は `astro-sdk` に同梱。
