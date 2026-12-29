import assert from 'node:assert/strict';
import { test } from 'node:test';
import { MapDslError } from '../src/dsl/ast';
import {
  checkProgram,
  initVars,
  mapViewOf,
  renderChildren,
  renderMapView,
  runHandler,
  type EvalContext,
  type Value,
} from '../src/dsl/evaluate';
import { inlineMarkdownToHtml, isAllowedUrl } from '../src/dsl/markdown';
import { parseMapDsl } from '../src/dsl/parse';
import type { MapViewDefinition } from '../src/dsl/schema';

const mapViews: MapViewDefinition[] = [
  {
    name: 'MapLibreMapView',
    tag: 'mc-maplibre-map-view',
    client: 'x',
    designs: { namespace: 'MapLibreDesign', values: { OsmBrightJa: { $mc: 'MapLibreDesign', v: { id: 'osm-bright-ja' } } } },
  },
];

const EXAMPLE = `
MapLibreMapView {
    cameraPosition = MapCameraPosition(position = (36.238, 137.969), zoom = 15)
    mapDesign = MapLibreDesign.OsmBrightJa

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
        strokeWidth = 2.dp
    }

    onMapClick { selectedMarker = null }

    if (selectedMarker != null) {
        InfoBubble {
            marker = selectedMarker
            content {
                ## 松本城

                天守は**国宝**です。{ 波括弧 } も本文。
                    }
            }
        }
    }
}
`;

function load(source: string) {
  const program = parseMapDsl(source);
  const mapView = mapViewOf(program, mapViews);
  checkProgram(program, mapView);
  const ctx: EvalContext = { mapId: 'm', mapView, vars: new Map() };
  initVars(program, ctx);
  return { program, ctx };
}

function errorOf(source: string): string {
  try {
    load(source);
  } catch (e) {
    assert.ok(e instanceof MapDslError, String(e));
    return e.message;
  }
  assert.fail('expected an error');
}

test('the example: the map view, its elements, and the bubble after a click', () => {
  const { program, ctx } = load(EXAMPLE);
  const map = renderMapView(program, ctx);
  assert.deepEqual(map.params, {
    cameraPosition: { position: { latitude: 36.238, longitude: 137.969 }, zoom: 15 },
    mapDesignType: { $mc: 'MapLibreDesign', v: { id: 'osm-bright-ja' } },
  });

  let items = renderChildren(program, ctx);
  assert.deepEqual(items.map((i) => i.key), ['castle', 'm-2']);
  assert.deepEqual(items[0].params, {
    position: { latitude: 36.238, longitude: 137.969 },
    icon: { $mc: 'ColorDefaultIcon', v: [{ label: '城' }] },
  });
  assert.deepEqual(items[1].params, {
    center: { latitude: 36.238, longitude: 137.969 },
    radiusMeters: 300,
    fillColor: '#3366ff33',
    strokeWidth: 2,
  });

  // Clicking the marker: its state is handed to the handler.
  const click = items[0].events.find((e) => e.name === 'onClick')!;
  const state: Value = { k: 'state', kind: 'Marker', id: 'castle', ref: {} };
  assert.equal(runHandler(click, state, ctx).changed, true);
  items = renderChildren(program, ctx);
  const bubble = items.find((i) => i.name === 'InfoBubble')!;
  assert.deepEqual(bubble.params, { marker: 'castle' });
  assert.equal(bubble.markdown, '## 松本城\n\n天守は**国宝**です。{ 波括弧 } も本文。\n    }');

  // The same value again is not a change; a map click clears it.
  assert.equal(runHandler(click, state, ctx).changed, false);
  assert.equal(runHandler(program.root.events[0], { k: 'geo', lat: 0, lng: 0 }, ctx).changed, true);
  assert.equal(renderChildren(program, ctx).some((i) => i.name === 'InfoBubble'), false);
});

test('coordinates: a tuple and the Android forms are the same GeoPoint', () => {
  const { program, ctx } = load(`
MapLibreMapView {
    Polyline {
        points = [(36.0, 137.0), GeoPoint(36.1, 137.1), GeoPoint(latitude = 36.2, longitude = 137.2),
                  GeoPoint.fromLatLong(36.3, 137.3), GeoPoint.fromLongLat(137.4, 36.4)]
        strokeColor = Color.Red
    }
}`);
  const [line] = renderChildren(program, ctx);
  assert.deepEqual(line.params.points, [0, 1, 2, 3, 4].map((i) => ({ latitude: 36 + i / 10, longitude: 137 + i / 10 })));
  assert.equal(line.params.strokeColor, '#ff0000');
});

test('if / else if / else', () => {
  const { program, ctx } = load(`
MapLibreMapView {
    var mode = "b"
    if (mode == "a") {
        Marker { id = "a"; position = (1, 1) }
    } else if (mode == "b") {
        Marker { id = "b"
            position = (2, 2) }
    } else {
        Marker { id = "c"; position = (3, 3) }
    }
}`);
  assert.deepEqual(renderChildren(program, ctx).map((i) => i.key), ['b']);
  ctx.vars.set('mode', 'z');
  assert.deepEqual(renderChildren(program, ctx).map((i) => i.key), ['c']);
});

test('an element without an id keeps its key when an if before it changes', () => {
  const { program, ctx } = load(`
MapLibreMapView {
    var on = false
    if (on) {
        Marker { position = (1, 1) }
    }
    Marker { position = (2, 2) }
}`);
  const before = renderChildren(program, ctx).map((i) => i.key);
  ctx.vars.set('on', true);
  const after = renderChildren(program, ctx).map((i) => i.key);
  assert.equal(after.length, 2);
  assert.equal(after[1], before[0]);
});

test('raster layer source with an attribution in Markdown', () => {
  const { program, ctx } = load(`
MapLibreMapView {
    RasterLayer {
        source = RasterLayerSource.UrlTemplate(
            template = "https://example.com/{z}/{x}/{y}.png",
            tileSize = 256,
            scheme = TileScheme.TMS,
            attributionRules = [
                AttributionRule(attribution = "出典：[国土地理院](https://maps.gsi.go.jp/) <b>x</b>"),
            ],
        )
    }
}`);
  const [layer] = renderChildren(program, ctx);
  assert.deepEqual(layer.params.source, {
    type: 'UrlTemplate',
    template: 'https://example.com/{z}/{x}/{y}.png',
    tileSize: 256,
    scheme: 'TMS',
    attributionRules: [
      { attribution: '出典：<a href="https://maps.gsi.go.jp/" target="_blank" rel="noopener">国土地理院</a> &lt;b&gt;x&lt;/b&gt;' },
    ],
  });
});

test('the build stops on a wrong name or type, also in a branch not taken', () => {
  assert.match(errorOf('MapLibreMapView {\n  Markr { position = (1, 1) }\n}'), /Unknown element Markr \(did you mean Marker\?\)/);
  assert.match(errorOf('MapLibreMapView {\n  Marker { positon = (1, 1) }\n}'), /no property "positon" \(did you mean position\?\)/);
  assert.match(errorOf('MapLibreMapView {\n  var on = false\n  if (on) {\n    Circle { center = (1, 1); radiusMeters = "300" }\n  }\n}'), /Expected a number/);
  assert.match(errorOf('MapLibreMapView {\n  Circle { center = (1, 1); radiusMeters = 3; strokeWidth = 4 }\n}'), /a length such as 4\.dp/);
  assert.match(errorOf('MapLibreMapView {\n  Marker { position = (137.9, 36.2) }\n}'), /Latitude 137.9 is out of range/);
  assert.match(errorOf('MapLibreMapView {\n  Marker { position = (1, 1); onClik { } }\n}'), /no event "onClik" \(did you mean onClick\?\)/);
  assert.match(errorOf('MapLibreMapView {\n  onMapClick { nope = 1 }\n}'), /Unknown var "nope"/);
  assert.match(errorOf('MapLibreMapView {\n  InfoBubble { position = (1, 1)\n    content {\n      text\n'), /content \{ is not closed/);
  assert.match(errorOf('MapLibreMapView {\n  Marker { position = (1, 1); icon = Color.Redd }\n}'), /Unknown color Color.Redd \(did you mean Color.Red\?\)/);
  assert.match(errorOf('GoogleMapView {\n}'), /GoogleMapView is not a map view/);
});

test('error positions are lines and columns of the block', () => {
  try {
    parseMapDsl('MapLibreMapView {\n  Marker { position = (1, 1) ]\n}');
    assert.fail('expected an error');
  } catch (e) {
    assert.ok(e instanceof MapDslError);
    assert.deepEqual(e.pos, { line: 2, column: 30 });
  }
});

test('a handler error keeps what was assigned before it', () => {
  const { program, ctx } = load(`
MapLibreMapView {
    var a = 1
    onMapClick { point ->
        a = 2
        a = point.nothing
    }
}`);
  const result = runHandler(program.root.events[0], { k: 'geo', lat: 0, lng: 0 }, ctx);
  assert.equal(result.changed, true);
  assert.ok(result.error instanceof MapDslError);
  assert.equal(ctx.vars.get('a'), 2);
});

test('Markdown rules: inline HTML shows as text, only safe URLs', () => {
  assert.equal(inlineMarkdownToHtml('**a** <script>x</script>'), '<strong>a</strong> &lt;script&gt;x&lt;/script&gt;');
  assert.equal(inlineMarkdownToHtml('[x](javascript:alert(1))'), 'x)');
  assert.equal(isAllowedUrl('./images/a.png'), true);
  assert.equal(isAllowedUrl('https://a'), true);
  assert.equal(isAllowedUrl('JavaScript:alert(1)'), false);
  assert.equal(isAllowedUrl('data:text/html,x'), false);
});
