// Shape pages: node scripts/smoke-shape.mjs <screenshot dir>  (BASE defaults to the dev server)
import { chromium } from 'playwright';
const BASE = process.env.BASE ?? 'http://localhost:4393';
const out = process.argv[2] ?? '.';
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
// Other pages are edited while this runs: keep Vite's HMR socket silent so the page is not reloaded mid-test.
await page.routeWebSocket(/\/\?token=|vite-hmr|:\d+\/$/, () => {});
const errors = [];
const isExpected = (text) => /\/intro\/.*\.gif/.test(text) || /Failed to load resource: the server responded with a status of 404/.test(text);
page.on('console', (m) => { if (m.type() === 'error' && !isExpected(m.text() + (m.location()?.url ?? ''))) errors.push(m.text()); });
page.on('pageerror', (e) => errors.push(String(e)));
page.on('requestfailed', () => {});
const res = {};
const ok = (name, cond, detail) => { res[name] = cond ? 'OK' : `FAIL ${JSON.stringify(detail)}`; };
const dismissIntro = () => page.evaluate(() => document.querySelector('[data-intro-close]')?.click());
const ev = (fn, arg) => page.evaluate(fn, arg);
const settle = async (ms = 1500) => {
  await page.waitForFunction(() => document.getElementById('map'), null, { timeout: 30000 });
  await page.evaluate(() => document.getElementById('map').loaded);
  await page.waitForTimeout(ms);
  await dismissIntro();
  await page.waitForTimeout(200);
};
const nav = async (href) => {
  await page.click(`.desktop-sidebar a[href="${href}"]`);
  await page.waitForFunction((h) => location.pathname === h, href);
  await settle(2000);
};
// Page coordinates of a geo point on the map.
const screenOf = (point) => ev(async (p) => {
  const m = document.getElementById('map');
  const o = await m.controller.holder.toScreenOffset(p);
  const r = m.getBoundingClientRect();
  return o ? { x: r.left + o.x, y: r.top + o.y } : null;
}, point);
const markerPos = (domId, markerId) => ev(([d, id]) => {
  const el = document.getElementById(d);
  const s = el.localName === 'mc-marker' ? el.state : [...el.states].find((x) => x.id === id);
  return { latitude: s.position.latitude, longitude: s.position.longitude };
}, [domId, markerId]);
// Drags a default marker icon (anchored at its bottom tip) by (dx, dy).
const dragMarker = async (domId, markerId, dx, dy) => {
  const p = await screenOf(await markerPos(domId, markerId));
  await page.mouse.move(p.x, p.y - 18);
  await page.mouse.down();
  for (let i = 1; i <= 10; i++) { await page.mouse.move(p.x + (dx * i) / 10, p.y - 18 + (dy * i) / 10); await page.waitForTimeout(16); }
  await page.mouse.up();
  await page.waitForTimeout(300);
};
const near = (a, b, eps = 1e-9) => Math.abs(a.latitude - b.latitude) < eps && Math.abs(a.longitude - b.longitude) < eps;
const panelTitle = () => ev(() => document.querySelector('.control-panel-title')?.textContent);
const shot = (name) => page.screenshot({ path: `${out}/${name}.png` });

// ---------------------------------------------------------------- polyline (en)
await page.goto(`${BASE}/maplibre/polyline/en`);
await settle();
const pl = await ev(() => {
  const m = document.getElementById('map');
  const line = document.getElementById('example_polyline').state;
  const markers = [...document.getElementById('polyline-waypoints').states];
  return { line: m.controller.hasPolyline(line), n: line.points.length, markers: markers.length,
    all: markers.every((s) => m.controller.hasMarker(s)), labels: markers.map((s) => s.icon.label).join(','), title: document.title };
});
ok('polyline: overlays', pl.line && pl.n === 6 && pl.markers === 6 && pl.all, pl);
ok('polyline: labels', pl.labels === 'S,1,2,3,4,E', pl.labels);
await dragMarker('polyline-waypoints', 'waypoint_2', 80, -40);
const plDrag = await ev(() => {
  const line = document.getElementById('example_polyline').state;
  const m = [...document.getElementById('polyline-waypoints').states][2];
  return { p: { latitude: line.points[2].latitude, longitude: line.points[2].longitude }, m: { latitude: m.position.latitude, longitude: m.position.longitude } };
});
ok('polyline: drag reshapes', near(plDrag.p, plDrag.m) && Math.abs(plDrag.m.latitude - 21.387314) > 1e-4, plDrag);
await shot('polyline-en');
const map2d = await page.evaluateHandle(() => document.getElementById('map'));
const oldLine = await page.evaluateHandle(() => document.getElementById('example_polyline').state);

// ---------------------------------------------------------------- polygon (en)
await nav('/maplibre/polygon/en');
const pg = await ev(([before, line]) => {
  const m = document.getElementById('map');
  const poly = document.getElementById('demo-polygon').state;
  const markers = [...document.getElementById('polygon-vertices').states];
  return { same: before === m, lineGone: !m.controller.hasPolyline(line) && !document.getElementById('example_polyline'),
    poly: m.controller.hasPolygon(poly), markers: markers.length, all: markers.every((s) => m.controller.hasMarker(s)),
    zoom: m.state.cameraPosition.zoom, lat: m.state.cameraPosition.position.latitude };
}, [map2d, oldLine]);
ok('polygon: map persisted, previous gone', pg.same && pg.lineGone, pg);
ok('polygon: overlays + camera', pg.poly && pg.markers === 12 && pg.all && Math.abs(pg.zoom - 16) < 0.1 && Math.abs(pg.lat - 41.7969) < 0.01, pg);
{
  const p = await screenOf({ latitude: 41.7969, longitude: 140.7569 });
  await page.mouse.click(p.x, p.y);
  await page.waitForTimeout(500);
  const toast = await ev(() => document.getElementById('toast-stack').textContent);
  ok('polygon: click toast', toast.includes('Polygon clicked'), toast);
}
await ev(() => { const i = document.querySelector('#polygon-fill-opacity input'); i.value = '0.7'; i.dispatchEvent(new Event('input')); });
await ev(() => { const i = document.querySelector('#polygon-stroke-width input'); i.value = '6.5'; i.dispatchEvent(new Event('input')); });
const immediate = await ev(() => document.getElementById('demo-polygon').state.fillColor);
await page.waitForTimeout(300);
const pgS = await ev(() => { const s = document.getElementById('demo-polygon').state; return { fill: s.fillColor, width: s.strokeWidth, label: document.querySelector('#polygon-stroke-width [data-slider-value]').textContent }; });
ok('polygon: sliders (fill debounced)', immediate === 'rgba(0, 100, 230, 0.3)' && pgS.fill === 'rgba(0, 100, 230, 0.7)' && pgS.width === 6.5 && pgS.label === '6.5px', { immediate, pgS });
await dragMarker('polygon-vertices', 'vertex-0', -60, -30);
const pgD = await ev(() => {
  const poly = document.getElementById('demo-polygon').state;
  const m = [...document.getElementById('polygon-vertices').states][0];
  return { p: { latitude: poly.points[0].latitude, longitude: poly.points[0].longitude }, m: { latitude: m.position.latitude, longitude: m.position.longitude } };
});
ok('polygon: vertex drag', near(pgD.p, pgD.m) && Math.abs(pgD.m.latitude - 41.79883) > 1e-4, pgD);
await shot('polygon-en');
const oldPoly = await page.evaluateHandle(() => document.getElementById('demo-polygon').state);

// ---------------------------------------------------------------- polygon-click (en)
await nav('/maplibre/polygon-click/en');
const pc = await ev(([before, poly]) => {
  const m = document.getElementById('map');
  const states = [...document.getElementById('california').states];
  return { same: before === m, prevGone: !m.controller.hasPolygon(poly), n: states.length, all: states.every((s) => m.controller.hasPolygon(s)),
    noMarkers: !document.getElementById('polygon-vertices') };
}, [map2d, oldPoly]);
ok('polygon-click: map persisted, previous gone', pc.same && pc.prevGone && pc.noMarkers, pc);
ok('polygon-click: polygons', pc.n === 7 && pc.all, pc);
const bubbleState = () => ev(() => {
  const b = document.getElementById('polygon-click-bubble');
  const markers = [...document.getElementById('polygon-click-marker').states];
  const m = document.getElementById('map');
  return { vis: getComputedStyle(b).visibility, text: b.textContent.trim(), markers: markers.length, id: markers[0]?.id,
    registered: markers.every((s) => m.controller.hasMarker(s)) };
});
{
  const inside = await screenOf({ latitude: 37.2, longitude: -119.6 });
  await page.mouse.click(inside.x, inside.y);
  await page.waitForTimeout(800);
  const a = await bubbleState();
  ok('polygon-click: inside', a.vis === 'visible' && a.text.startsWith('Inside') && a.markers === 1 && a.registered, a);
  await shot('polygon-click-en');
  const outside = await screenOf({ latitude: 34.0, longitude: -126.0 });
  await page.mouse.click(outside.x, outside.y);
  await page.waitForTimeout(800);
  const b = await bubbleState();
  ok('polygon-click: outside', b.vis === 'visible' && b.text === 'Outside' && b.markers === 1 && b.id !== a.id, { a, b });
}
const oldCal = await page.evaluateHandle(() => [...document.getElementById('california').states][0]);

// ---------------------------------------------------------------- polygon-hole (en)
await nav('/maplibre/polygon-hole/en');
const ph = await ev(([before, cal]) => {
  const m = document.getElementById('map');
  const poly = document.getElementById('world-hole').state;
  const markers = [...document.getElementById('polygon-hole-vertices').states];
  return { same: before === m, prevGone: !m.controller.hasPolygon(cal) && !document.querySelector('.mc-info-bubble [data-polygon-click-message]'),
    poly: m.controller.hasPolygon(poly), holes: poly.holes.length, markers: markers.length, labels: markers.map((s) => s.icon.label).join(','),
    all: markers.every((s) => m.controller.hasMarker(s)), clickCleared: m.onMapClick === null };
}, [map2d, oldCal]);
ok('polygon-hole: map persisted, previous gone', ph.same && ph.prevGone && ph.clickCleared, ph);
ok('polygon-hole: overlays', ph.poly && ph.holes >= 1 && ph.markers === 6 && ph.all && ph.labels === '1-1,1-2,1-3,2-1,2-2,2-3', ph);
await dragMarker('polygon-hole-vertices', 'hole-0-0', 50, -40);
const phD = await ev(() => {
  const poly = document.getElementById('world-hole').state;
  const m = [...document.getElementById('polygon-hole-vertices').states][0];
  return { p: { latitude: poly.holes[0][0].latitude, longitude: poly.holes[0][0].longitude }, m: { latitude: m.position.latitude, longitude: m.position.longitude },
    other: poly.holes[1]?.[0].latitude, n: poly.holes.length, sizes: poly.holes.map((h) => h.length) };
});
ok('polygon-hole: hole vertex drag', near(phD.p, phD.m) && Math.abs(phD.m.latitude - 43.100869) > 1e-4 && phD.other === 43.060351 && phD.sizes.join() === '3,3', phD);
await shot('polygon-hole-en');
// The camera stays inside the mask.
for (let i = 0; i < 8; i++) {
  await page.mouse.move(700, 300); await page.mouse.down();
  for (let k = 1; k <= 10; k++) { await page.mouse.move(700 + 40 * k, 300 + 50 * k); await page.waitForTimeout(16); }
  await page.mouse.up(); await page.waitForTimeout(200);
}
await page.waitForTimeout(800);
const restricted = await ev(() => { const p = document.getElementById('map').state.cameraPosition.position; return { lat: p.latitude, lng: p.longitude }; });
ok('polygon-hole: camera restricted', restricted.lat >= 41.99 && restricted.lat <= 44.21 && restricted.lng >= 139.99 && restricted.lng <= 142.81, restricted);

// ---------------------------------------------------------------- polygons (en)
await nav('/maplibre/polygons/en');
const hexCam = await ev(() => { const p = document.getElementById('map').state.cameraPosition.position; return { lat: p.latitude, lng: p.longitude }; });
ok('polygons: restriction cleared, initial camera', Math.abs(hexCam.lat - 35.6835) < 0.01 && Math.abs(hexCam.lng - 139.7097) < 0.01, hexCam);
const hexCount = () => ev(() => {
  const m = document.getElementById('map');
  const states = [...document.getElementById('hexagons').states];
  return { n: states.length, all: states.every((s) => m.controller.hasPolygon(s)), title: document.querySelector('#polygons-panel .control-panel-title').textContent,
    fill00: states[0]?.fillColor };
});
const h0 = await hexCount();
ok('polygons: initial', h0.n === 30 && h0.all && h0.title === 'Polygons (30)', h0);
await page.click('[data-testid="addRow"]'); await page.waitForTimeout(300);
const h1 = await hexCount();
ok('polygons: add row', h1.n === 40 && h1.all && h1.title === 'Polygons (40)', h1);
await page.click('[data-testid="removeRow"]'); await page.click('[data-testid="removeRow"]'); await page.waitForTimeout(300);
const h2 = await hexCount();
ok('polygons: remove row', h2.n === 20 && h2.all && h2.title === 'Polygons (20)', h2);
{
  const c = await screenOf({ latitude: 35.6895 - 0.004, longitude: 139.6917 + 0.004 * 3 + 0.002 });
  await page.mouse.click(c.x, c.y);
  await page.waitForTimeout(400);
  const tapped = await ev(() => [...document.getElementById('hexagons').states].find((s) => s.id === 'hex-1-3').fillColor);
  ok('polygons: tap changes fill', tapped === 'rgba(156, 39, 176, 0.8)', tapped);
}
await page.click('[data-testid="recolor"]'); await page.waitForTimeout(300);
const h3 = await hexCount();
ok('polygons: recolor in place', h3.n === 20 && h3.all && h3.fill00 === 'rgba(234, 67, 53, 0.4)', h3);
// After recolor the map keeps its registered states (synced from the new ones, as in Vue),
// so a tap recolors the registered one: check polygons-en.png (only hex-1-5 purple: recolor reset hex-1-3).
{
  const c = await screenOf({ latitude: 35.6895 - 0.004, longitude: 139.6917 + 0.004 * 5 + 0.002 });
  await page.mouse.click(c.x, c.y);
  await page.waitForTimeout(600);
}
await shot('polygons-en');

// ---------------------------------------------------------------- rectangle (en)
await nav('/maplibre/rectangle/en');
const rect = await ev(() => {
  const m = document.getElementById('map');
  const cells = [...document.getElementById('rectangle-grid').states];
  const area = document.getElementById('area').state;
  return { cells: cells.length, all: cells.every((s) => m.controller.hasPolygon(s.polygon)), area: m.controller.hasPolygon(area.polygon),
    sw: m.controller.hasMarker(document.getElementById('rect-sw').state), ne: m.controller.hasMarker(document.getElementById('rect-ne').state),
    hexGone: !document.getElementById('hexagons') };
});
ok('rectangle: overlays, previous gone', rect.cells === 100 && rect.all && rect.area && rect.sw && rect.ne && rect.hexGone, rect);
const msg = () => ev(() => document.querySelector('[data-testid="rectangleMessage"]').textContent);
{
  const c = await screenOf({ latitude: 35.6700 + 0.0012 * 2 + 0.0005, longitude: 139.7760 + 0.0012 * 4 + 0.0005 });
  await page.mouse.click(c.x, c.y); await page.waitForTimeout(400);
  const m1 = await msg();
  const fill = await ev(() => [...document.getElementById('rectangle-grid').states].find((s) => s.id === 'cell-2-4').fillColor);
  ok('rectangle: cell toggles', m1 === 'cell cell-2-4 on' && fill === 'rgba(37, 99, 235, 0.8)', { m1, fill });
  await page.mouse.click(c.x, c.y); await page.waitForTimeout(400);
  ok('rectangle: cell toggles back', (await msg()) === 'cell cell-2-4 off', await msg());
  const a = await screenOf({ latitude: 35.6800, longitude: 139.7650 });
  await page.mouse.click(a.x, a.y); await page.waitForTimeout(400);
  ok('rectangle: area click', /^area tapped at 35\.68\d\d, 139\.76\d\d$/.test(await msg()), await msg());
}
await dragMarker('rect-sw', null, -70, 50);
const rD = await ev(() => {
  const area = document.getElementById('area').state;
  const sw = document.getElementById('rect-sw').state.position;
  return { b: { latitude: area.bounds.southWest.latitude, longitude: area.bounds.southWest.longitude }, m: { latitude: sw.latitude, longitude: sw.longitude },
    ne: area.bounds.northEast.latitude };
});
ok('rectangle: corner drag reshapes', near(rD.b, rD.m) && rD.m.latitude < 35.6745 - 1e-4 && Math.abs(rD.ne - 35.6855) < 1e-9, rD);
await shot('rectangle-en');
const oldArea = await page.evaluateHandle(() => document.getElementById('area').state.polygon);

// ---------------------------------------------------------------- polyline-click (maplibre-3d, en)
await nav('/maplibre-3d/polyline-click/en');
const map3d = await page.evaluateHandle(() => document.getElementById('map'));
const pk = await ev(([before]) => {
  const m = document.getElementById('map');
  const red = document.getElementById('example_polyline').state;
  const blue = document.getElementById('example_polyline-straight').state;
  return { differentMap: before !== m, red: m.controller.hasPolyline(red), blue: m.controller.hasPolyline(blue),
    oldMapGone: !before.isConnected, rectGone: !document.getElementById('area') };
}, [map2d]);
ok('polyline-click (3d): own map, overlays', pk.differentMap && pk.red && pk.blue && pk.oldMapGone && pk.rectGone, pk);
{
  // A point on the HND -> SFO great circle.
  const onArc = await ev(() => {
    const rad = Math.PI / 180;
    const toV = (lat, lng) => [Math.cos(lat * rad) * Math.cos(lng * rad), Math.cos(lat * rad) * Math.sin(lng * rad), Math.sin(lat * rad)];
    const a = toV(35.548852, 139.784086); const b = toV(37.615223, -122.389979);
    const f = 0.2; const dot = a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; const w = Math.acos(dot);
    const s = (t) => Math.sin(t * w) / Math.sin(w);
    const v = a.map((x, i) => x * s(1 - f) + b[i] * s(f));
    return { latitude: Math.atan2(v[2], Math.hypot(v[0], v[1])) / rad, longitude: Math.atan2(v[1], v[0]) / rad };
  });
  const p = await screenOf(onArc);
  await page.mouse.click(p.x, p.y); await page.waitForTimeout(800);
  const placed = await ev(() => {
    const m = document.getElementById('map');
    const states = [...document.getElementById('polyline-click-markers').states];
    return states.map((s) => ({ id: s.id, color: s.icon.fillColor, reg: m.controller.hasMarker(s) }));
  });
  ok('polyline-click: tap drops marker', placed.length === 1 && placed[0].id === 'polyline-click-0' && placed[0].color === '#ff0000' && placed[0].reg, { onArc, p, placed });
  await page.mouse.click(p.x, p.y); await page.waitForTimeout(800);
  const placed2 = await ev(() => [...document.getElementById('polyline-click-markers').states].map((s) => s.id));
  ok('polyline-click: markers accumulate', placed2.join() === 'polyline-click-0,polyline-click-1', placed2);
}
await shot('polyline-click-3d-en');
const oldRed = await page.evaluateHandle(() => document.getElementById('example_polyline').state);

// ---------------------------------------------------------------- polygon-geodesic (maplibre-3d, en)
await nav('/maplibre-3d/polygon-geodesic/en');
const pgeo = await ev(([before, red]) => {
  const m = document.getElementById('map');
  return { same: before === m, redGone: !m.controller.hasPolyline(red), linear: m.controller.hasPolygon(document.getElementById('linear-triangle').state),
    geodesic: m.controller.hasPolygon(document.getElementById('geodesic-triangle').state), markersGone: !document.getElementById('polyline-click-markers'),
    zoom: m.state.cameraPosition.zoom };
}, [map3d, oldRed]);
ok('polygon-geodesic (3d): map persisted, previous gone', pgeo.same && pgeo.redGone && pgeo.markersGone, pgeo);
ok('polygon-geodesic: overlays', pgeo.linear && pgeo.geodesic, pgeo);
{
  const p = await screenOf({ latitude: 38, longitude: 0 });
  await page.mouse.click(p.x, p.y); await page.waitForTimeout(900);
  const g = await ev(() => {
    const b = document.getElementById('polygon-geodesic-bubble');
    const states = [...document.getElementById('polygon-geodesic-marker').states];
    return { vis: getComputedStyle(b).visibility, text: b.textContent.trim(), n: states.length, color: states[0]?.icon.fillColor,
      reg: states.every((s) => document.getElementById('map').controller.hasMarker(s)) };
  });
  ok('polygon-geodesic: tap shows marker + bubble', g.vis === 'visible' && /Triangle$/.test(g.text) && g.n === 1 && g.reg &&
    ((g.text === 'Geodesic Triangle' && g.color === '#f59e0b') || (g.text === 'Linear Triangle' && g.color === '#2563eb')), g);
  res['polygon-geodesic: tapped'] = g.text;
}
await shot('polygon-geodesic-3d-en');

// ---------------------------------------------------------------- back to 2D, ja pages
await page.goto(`${BASE}/maplibre/polygon/ja`);
await settle();
await nav('/maplibre/polygon-hole/ja');
const back2d = await page.evaluateHandle(() => document.getElementById('map'));
await nav('/maplibre-3d/polygon-geodesic/ja');
const geoJa = await ev(([b]) => ({ differentMap: b !== document.getElementById('map'), title: document.querySelector('.control-panel-title').textContent,
  bubbleHidden: getComputedStyle(document.getElementById('polygon-geodesic-bubble')).visibility }), [back2d]);
ok('polygon-geodesic ja', geoJa.differentMap && geoJa.title === '測地線ポリゴン' && geoJa.bubbleHidden === 'hidden', geoJa);
await shot('polygon-geodesic-3d-ja');
await nav('/maplibre/polyline/ja');
const backJa = await ev(() => ({ poly: document.getElementById('map').controller.hasPolyline(document.getElementById('example_polyline').state) }));
ok('3d -> 2d: polyline drawn', backJa.poly, backJa);
const jaPages = [
  ['polyline', 'maplibre', '説明', ['example_polyline']],
  ['polygon', 'maplibre', 'ポリゴンのサンプル', ['demo-polygon']],
  ['polygon-click', 'maplibre', 'ポリゴンのクリック', []],
  ['polygon-hole', 'maplibre', '穴付きポリゴン', ['world-hole']],
  ['polygons', 'maplibre', '複数のポリゴン（30）', []],
  ['rectangle', 'maplibre', '矩形', ['area']],
  ['polyline-click', 'maplibre-3d', '説明', ['example_polyline', 'example_polyline-straight']],
  ['polygon-geodesic', 'maplibre-3d', '測地線ポリゴン', ['linear-triangle', 'geodesic-triangle']],
];
for (const [id, prov, title, ids] of jaPages) {
  const href = `/${prov}/${id}/ja`;
  await nav(href);
  const r = await ev((ids) => {
    const m = document.getElementById('map');
    const reg = ids.every((i) => { const s = document.getElementById(i).state; return m.controller.hasPolygon(s.polygon ?? s) || m.controller.hasPolyline(s); });
    return { title: document.querySelector('.control-panel-title').textContent, reg, lang: document.documentElement.lang,
      polygons: document.getElementById('hexagons') ? [...document.getElementById('hexagons').states].length : null,
      california: document.getElementById('california') ? [...document.getElementById('california').states].length : null };
  }, ids);
  ok(`ja ${prov}/${id}`, r.title === title && r.reg && r.lang === 'ja' && (id !== 'polygons' || r.polygons === 30) && (id !== 'polygon-click' || r.california === 7), r);
  await shot(`${id}-ja`);
}

res.errors = errors;
console.log(JSON.stringify(res, null, 2));
await browser.close();
