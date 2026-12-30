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
  valueRefs,
  valueText,
  withoutCode,
  type EvalContext,
  type Value,
} from '../src/dsl/evaluate';
import { HtmlBalancer } from '../src/dsl/html';
import { inlineMarkdownToHtml, isAllowedUrl } from '../src/dsl/markdown';
import { buildMap, sanitizeMarkdown } from '../src/dsl/remark';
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

test('bubble HTML: what GitHub shows, nothing else', () => {
  const clean = (h: string) => {
    const b = new HtmlBalancer();
    return b.sanitize(h) + b.finish();
  };
  assert.equal(clean('<b>a</b><br><kbd>k</kbd><ruby>x<rt>y</rt></ruby>'), '<b>a</b><br><kbd>k</kbd><ruby>x<rt>y</rt></ruby>');
  // Not on the list: the tags go, the text stays; script-like text goes too.
  assert.equal(clean('<form><input value=1>t</form><script>alert(1)</script><style>p{}</style>'), 't');
  // Attributes: style/class/id/on* go; name is prefixed.
  assert.equal(
    clean('<span style="color:red" class="c" id="i" onclick="x()" title="t">s</span>'),
    '<span title="t">s</span>',
  );
  assert.equal(clean('<img name="querySelector" src="https://a/b.png">'), '<img name="user-content-querySelector" src="https://a/b.png">');
  // URLs: http(s)/mailto/relative only, also when spelled to slip through.
  assert.equal(clean('<a href="javascript:alert(1)">x</a>'), '<a>x</a>');
  assert.equal(clean('<a href="java&#9;script:alert(1)">x</a>'), '<a>x</a>');
  assert.equal(clean('<a href="mailto:a@b">x</a>'), '<a href="mailto:a@b">x</a>');
  assert.equal(clean('<img src="data:image/png;base64,AA">'), '<img>');
  assert.equal(clean('<source srcset="a.webp 1x, javascript:x 2x">'), '<source>');
  // Quotes in a value cannot open a new attribute.
  assert.equal(clean(`<a href='https://a/"onmouseover="x'>x</a>`), '<a href="https://a/&quot;onmouseover=&quot;x">x</a>');
  // Balanced: a stray end tag goes, what is left open is closed.
  assert.equal(clean('</div></mc-info-bubble><details><summary>s</summary>'), '<details><summary>s</summary></details>');
  assert.equal(clean('<!-- c --><!DOCTYPE html>a < b'), 'a &lt; b');
});

test('bubble Markdown: balanced over the whole bubble; a relative <img> is a Markdown image', () => {
  const out = sanitizeMarkdown([
    { type: 'html', value: '<details>' },
    { type: 'paragraph', children: [{ type: 'text', value: 't' }, { type: 'html', value: '</div>' }] },
    { type: 'html', value: '<img src="./a.png" width="32" alt="A" onerror="x()">' },
  ]);
  assert.deepEqual(out, [
    { type: 'html', value: '<details>' },
    { type: 'paragraph', children: [{ type: 'text', value: 't' }, { type: 'html', value: '' }] },
    { type: 'image', url: './a.png', alt: 'A', title: null, data: { hProperties: { width: '32' } } },
    { type: 'html', value: '</details>' },
  ]);
});

test('extensions: a package\'s elements, Android Int colors, files resolved at build', () => {
  const nodes = buildMap(
    `MapLibreMapView {
    var o = 1.0
    GeoJSONLayer {
        source = "./a.geojson"
        fillColor = "#3bb2d07f"
        strokeColor = Color.Red
        opacity = o
    }
}`,
    { path: '/docs/page.md', fenceLine: 0, index: 0 },
    {
      mapViews,
      elements: {
        GeoJSONLayer: {
          tag: 'mc-geojson-layer',
          client: 'pkg/client',
          props: { source: 'asset', fillColor: 'argb', strokeColor: 'argb', opacity: 'number' },
          required: [['source']],
          events: {},
          liveParams: false,
        },
      },
      resolveAsset: (path, doc) => `/_mapconductor/h/${path.slice(2)}?from=${doc}`,
    },
    () => [],
  );
  const htmlOut = nodes.map((n) => n.value ?? '').join('');
  const params = JSON.parse(/<mc-geojson-layer [^>]*params="([^"]*)"/.exec(htmlOut)![1].replace(/&quot;/g, '"'));
  assert.deepEqual(params, { source: '/_mapconductor/h/a.geojson?from=/docs/page.md', fillColor: 0x7f3bb2d0, strokeColor: 0xffff0000, opacity: 1 });
  // The browser gets the served URL and the element's definition, not the package.
  const script = JSON.parse(/<script [^>]*>(.*)<\/script>/.exec(htmlOut)![1]);
  assert.equal(script.elements.GeoJSONLayer.tag, 'mc-geojson-layer');
  assert.ok(JSON.stringify(script.program).includes('/_mapconductor/h/a.geojson?from=/docs/page.md'));
  assert.ok(!JSON.stringify(script.program).includes('"./a.geojson"'));

  const options = { mapViews, elements: { L: { tag: 'mc-l', props: { source: 'asset' as const }, required: [], events: {} } } };
  // Unknown without the package; a file is a literal; a missing file stops the build at its line.
  assert.throws(() => buildMap('MapLibreMapView {\n    L { }\n}', { path: undefined, fenceLine: 0, index: 0 }, { mapViews }, () => []), /Unknown element L/);
  assert.throws(
    () => buildMap('MapLibreMapView {\n    var f = "./a"\n    L { source = f }\n}', { path: undefined, fenceLine: 0, index: 0 }, options, () => []),
    /source is a file, written as a string/,
  );
  assert.throws(
    () => buildMap('MapLibreMapView {\n    L { source = "./none.geojson" }\n}', { path: 'x.md', fenceLine: 4, index: 0 }, {
      ...options,
      resolveAsset: () => { throw new Error('"./none.geojson": no such file'); },
    }, () => []),
    /x\.md:6:9: "\.\/none\.geojson": no such file/,
  );
});

test('feature events: two parameters, read the feature, too many is an error', () => {
  const layer = {
    tag: 'mc-l',
    props: { source: 'asset' as const },
    required: [],
    events: { onClick: 'feature' as const },
  };
  const source = `MapLibreMapView {
    var at = null
    var name = null
    L {
        source = "./a"
        onClick { feature, position ->
            at = position
            name = feature.properties.name
        }
    }
}`;
  const program = parseMapDsl(source);
  const event = (program.root.children[0] as { events: { params: string[] }[] }).events[0];
  assert.deepEqual(event.params, ['feature', 'position']);
  const elements = { ...{}, L: layer };
  checkProgram(program, mapViewOf(program, mapViews), { elements });
  const ctx: EvalContext = { mapId: 'm', mapView: null, vars: new Map(), elements };
  initVars(program, ctx);
  const feature: Value = { k: 'obj', name: 'Feature', args: { id: 'f', properties: { k: 'obj', name: 'Feature.properties', args: { name: 'A' } } } };
  const result = runHandler(event as never, [feature, { k: 'geo', lat: 1, lng: 2 }], ctx);
  assert.equal(result.error, null);
  assert.deepEqual(ctx.vars.get('at'), { k: 'geo', lat: 1, lng: 2 });
  assert.equal(ctx.vars.get('name'), 'A');

  const three = parseMapDsl('MapLibreMapView {\n    L {\n        source = "./a"\n        onClick { a, b, c -> }\n    }\n}');
  assert.throws(() => checkProgram(three, mapViewOf(three, mapViews), { elements }), /hands over 2 values: write onClick \{ feature, position -> … \}/);
  const twice = () => parseMapDsl('MapLibreMapView {\n    onMapClick { a, a -> }\n}');
  assert.throws(twice, /two parameters named "a"/);
});

test('groups: a cluster holds markers (nested in the HTML, its map scope); others cannot', () => {
  const group = {
    tag: 'mc-marker-cluster-group',
    props: { clusterRadiusPx: 'number' as const },
    required: [],
    events: {},
    children: ['Marker'],
    mapScope: true,
  };
  const source = `MapLibreMapView {
    var show = true
    MarkerClusterGroup {
        clusterRadiusPx = 60
        Marker { id = "a"; position = (35, 139) }
        if (show) {
            Marker { id = "b"; position = (35.1, 139.1); onClick { m -> show = false } }
        }
    }
}`;
  const nodes = buildMap(source, { path: undefined, fenceLine: 0, index: 0 }, { mapViews, elements: { MarkerClusterGroup: group } }, () => []);
  const out = nodes.map((n) => n.value ?? '').join('');
  assert.match(out, /<mc-marker-cluster-group [^>]*data-mc-map [^>]*style="display:contents"><mc-marker id="a"[^>]*><\/mc-marker><mc-marker id="b"[^>]*><\/mc-marker><\/mc-marker-cluster-group>/);
  assert.throws(
    () => buildMap('MapLibreMapView {\n    MarkerClusterGroup {\n        Circle { center = (0, 0); radiusMeters = 1 }\n    }\n}', { path: undefined, fenceLine: 0, index: 0 }, { mapViews, elements: { MarkerClusterGroup: group } }, () => []),
    /MarkerClusterGroup holds Marker, not Circle/,
  );
  assert.throws(
    () => buildMap('MapLibreMapView {\n    Polygon {\n        points = [(0, 0), (1, 1), (0, 1)]\n        Marker { position = (0, 0) }\n    }\n}', { path: undefined, fenceLine: 0, index: 0 }, { mapViews }, () => []),
    /Polygon cannot hold other elements/,
  );
});

test('shape clicks hand an event (Android PolylineEvent): event.clicked, event.state.id', () => {
  const program = parseMapDsl(`MapLibreMapView {
    var at = null
    var line = null
    Polyline {
        id = "p"
        points = [(0, 0), (1, 1)]
        onClick { event ->
            at = event.clicked
            line = event.state.id
        }
    }
}`);
  checkProgram(program, mapViewOf(program, mapViews));
  const ctx: EvalContext = { mapId: 'm', mapView: null, vars: new Map() };
  initVars(program, ctx);
  const event = (program.root.children[0] as { events: never[] }).events[0];
  const value: Value = { k: 'obj', name: 'PolylineEvent', args: { state: { k: 'state', kind: 'Polyline', id: 'p', ref: {} }, clicked: { k: 'geo', lat: 0.5, lng: 0.5 } } };
  assert.equal(runHandler(event, value, ctx).error, null);
  assert.deepEqual(ctx.vars.get('at'), { k: 'geo', lat: 0.5, lng: 0.5 });
  assert.equal(ctx.vars.get('line'), 'p');
});

test('show-code: the block is also shown as code below its map (without the option)', () => {
  const source = 'MapLibreMapView {\n    Marker { position = (35, 139) }\n}\n';
  const plain = buildMap(source, { path: undefined, fenceLine: 0, index: 0 }, { mapViews }, () => []);
  assert.ok(!plain.some((n) => n.type === 'code'));
  const shown = buildMap(source, { path: undefined, fenceLine: 0, index: 0, meta: 'show-code' }, { mapViews }, () => []);
  assert.deepEqual(shown.at(-1), {
    type: 'code',
    lang: 'markdown',
    meta: null,
    value: '```mapconductor\nMapLibreMapView {\n    Marker { position = (35, 139) }\n}\n```',
  });
  // A block with a code block in a bubble is shown inside a longer fence.
  const nested = 'MapLibreMapView {\n    InfoBubble {\n        position = (0, 0)\n        content {\n            ```\n            x\n            ```\n        }\n    }\n}';
  const value = buildMap(nested, { path: undefined, fenceLine: 0, index: 0, meta: 'show-code' }, { mapViews }, (t) => [{ type: 'text', value: t }]).at(-1)!.value!;
  assert.ok(value.startsWith('````mapconductor\n') && value.endsWith('\n````'), value);
});

test('bubble values: {{ var.path }} shows a var (only that), refreshed with the vars', () => {
  const source = `MapLibreMapView {
    var quake = null
    InfoBubble {
        position = (0, 0)
        content { **M{{ quake.properties.mag }}** at {{ quake.properties.place }}, \`{{ code }}\` }
    }
}`;
  const md = (t: string) => [{ type: 'paragraph', children: [{ type: 'strong', children: [{ type: 'text', value: t.match(/\*\*(.*)\*\*/)![1] }] }, { type: 'text', value: t.slice(t.indexOf('**', 2) + 2).split('`')[0] }, { type: 'inlineCode', value: '{{ code }}' }] }];
  const out = buildMap(source, { path: undefined, fenceLine: 0, index: 0 }, { mapViews }, md as never).map((n) => JSON.stringify(n)).join('');
  // Spans for the values (empty: quake is null), the code left as written.
  assert.match(out, /<span data-mc-value=\\"quake.properties.mag\\"><\/span>/);
  assert.match(out, /<span data-mc-value=\\"quake.properties.place\\"><\/span>/);
  assert.match(out, /"inlineCode","value":"\{\{ code \}\}"/);
  const ctx: EvalContext = { mapId: 'm', mapView: null, vars: new Map() };
  ctx.vars.set('quake', { k: 'obj', name: 'Feature', args: { id: 'q', properties: { k: 'obj', name: 'Feature.properties', args: { mag: 6.1, place: 'Tonga' } } } });
  assert.equal(valueText('quake.properties.mag', ctx), '6.1');
  assert.equal(valueText('quake.properties.place', ctx), 'Tonga');
  assert.equal(valueText('quake.properties.none', ctx), '');
  ctx.vars.set('quake', null);
  assert.equal(valueText('quake.properties.mag', ctx), '');
  // Not a var, or more than a path: the build stops.
  const bad = (content: string) => () => buildMap(`MapLibreMapView {\n    var a = 1\n    InfoBubble {\n        position = (0, 0)\n        content { ${content} }\n    }\n}`, { path: undefined, fenceLine: 0, index: 0 }, { mapViews }, () => []);
  assert.throws(bad('{{ b }}'), /"b" is not a var/);
  assert.throws(bad('{{ a + 1 }}'), /a bubble shows a var or its property/);
  // Code is not looked into.
  const text = 'a {{ x }}\n```\n{{ y }}\n```\nb `{{ z }}` {{ w }}';
  assert.deepEqual(valueRefs(withoutCode(text)).map((r) => r.path), ['x', 'w']);
});

test('style files: resolved as a style (its references by the build), written as a literal', () => {
  const layer = { tag: 'mc-vector-tile-layer', props: { style: 'style' as const, zIndex: 'int' as const }, required: [['style']], events: {} };
  const kinds: string[] = [];
  const nodes = buildMap('MapLibreMapView {\n    VectorTileLayer { style = "./a.style.json"; zIndex = 1 }\n}', { path: '/d/p.md', fenceLine: 0, index: 0 }, {
    mapViews,
    elements: { VectorTileLayer: layer },
    resolveAsset: (path, _doc, kind) => { kinds.push(kind); return `/_mapconductor/h/${path.slice(2)}`; },
  }, () => []);
  assert.ok(kinds.length > 0 && kinds.every((k) => k === 'style'), kinds.join());
  assert.match(nodes.map((n) => n.value ?? '').join(''), /&quot;style&quot;:&quot;\/_mapconductor\/h\/a.style.json&quot;/);
  assert.throws(
    () => buildMap('MapLibreMapView {\n    var s = "./a.json"\n    VectorTileLayer { style = s }\n}', { path: undefined, fenceLine: 0, index: 0 }, { mapViews, elements: { VectorTileLayer: layer } }, () => []),
    /style is a file, written as a string/,
  );
});

test('image icons: ImageIcon(file) as Android, the file served by the build, also in a var or a handler', () => {
  const served = (path: string) => `/_mapconductor/h/${path.slice(2)}`;
  const block = [
    'MapLibreMapView {',
    '    var pin = ImageIcon("./pin.png", iconSize = 40.dp, anchor = Offset(0.5, 1.0))',
    '    Marker {',
    '        position = (35.68, 139.76)',
    '        icon = pin',
    '        onClick { pin = ImageIcon("./other.png", label = "B") }',
    '    }',
    '    Marker { position = (35.69, 139.77); icon = ImageIcon("https://example.com/a.png") }',
    '}',
  ].join('\n');
  const nodes = buildMap(block, { path: '/d/p.md', fenceLine: 0, index: 0 }, { mapViews, resolveAsset: served }, () => []);
  const html = nodes.map((n) => n.value ?? '').join('');
  // The element: js-sdk-core's `new ImageIcon(url, options)`.
  assert.match(html, /&quot;\$mc&quot;:&quot;ImageIcon&quot;,&quot;v&quot;:\[&quot;\/_mapconductor\/h\/pin.png&quot;,\{&quot;iconSize&quot;:40,&quot;anchor&quot;:\{&quot;x&quot;:0.5,&quot;y&quot;:1\}\}\]/);
  // The program the browser runs has the served files (the handler's too), not the document's paths.
  assert.ok(!html.includes('./pin.png') && !html.includes('./other.png'), 'paths of the document are shipped');
  assert.match(html, /\/_mapconductor\/h\/other.png/);
  assert.throws(
    () => buildMap('MapLibreMapView {\n    var f = "./a.png"\n    Marker { position = (1, 2); icon = ImageIcon(f) }\n}', { path: undefined, fenceLine: 0, index: 0 }, { mapViews }, () => []),
    /ImageIcon's file is written as a string/,
  );
  assert.throws(
    () => buildMap('MapLibreMapView {\n    Marker { position = (1, 2); icon = ImageIcon("./a.png", anchor = (0.5, 1)) }\n}', { path: undefined, fenceLine: 0, index: 0 }, { mapViews }, () => []),
    /Offset\(x, y\)/,
  );
});

test('map views: a param from the environment (an API key), not from the Markdown', () => {
  const keyed = { ...mapViews[0], name: 'KeyedMapView', tag: 'mc-keyed-map-view', envParams: { apiKey: 'PUBLIC_TEST_KEY' } };
  const html = (env?: Record<string, string>) =>
    buildMap('KeyedMapView {\n}', { path: undefined, fenceLine: 0, index: 0 }, { mapViews: [keyed], ...(env ? { env } : {}) }, () => [])
      .map((n) => n.value ?? '').join('');
  assert.match(html({ PUBLIC_TEST_KEY: 'k-123' }), /&quot;apiKey&quot;:&quot;k-123&quot;/);
  assert.doesNotMatch(html(), /apiKey/);
});

test('ResetButton: an element over the map, its place checked at build', () => {
  const html = buildMap('MapLibreMapView {\n    ResetButton { position = "left bottom" }\n}', { path: undefined, fenceLine: 0, index: 0 }, { mapViews }, () => [])
    .map((n) => n.value ?? '').join('');
  assert.match(html, /<mc-reset-button [^>]*params="\{&quot;position&quot;:&quot;left bottom&quot;\}"/);
  assert.match(buildMap('MapLibreMapView {\n    ResetButton {}\n}', { path: undefined, fenceLine: 0, index: 0 }, { mapViews }, () => [])
    .map((n) => n.value ?? '').join(''), /<mc-reset-button /);
  assert.throws(
    () => buildMap('MapLibreMapView {\n    ResetButton { position = "top left" }\n}', { path: undefined, fenceLine: 0, index: 0 }, { mapViews }, () => []),
    /"<left\|center\|right> <top\|center\|bottom>"/,
  );
});
