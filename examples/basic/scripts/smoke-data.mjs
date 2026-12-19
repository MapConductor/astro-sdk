// Data pages (boston-buildings / boston-roads / boston-trees / antenna-horizons /
// ground-image / raster-layer): node scripts/smoke-data.mjs <screenshot dir>
// BASE defaults to the dev server.
import { chromium } from 'playwright';
const BASE = process.env.BASE ?? 'http://localhost:4393';
const out = process.argv[2] ?? '.';
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const errors = [];
const missing = [];
// Where the run was (the last navigation, and how long since) when a request failed.
let phase = { name: 'start', at: Date.now() };
const setPhase = (name) => { phase = { name, at: Date.now() }; };
let reloads = 0;
let page = null;
/** A new tab with the listeners and helpers; the previous one is closed. */
async function openPage() {
  if (page) await Promise.race([page.close(), new Promise((r) => setTimeout(r, 10000))]);
  page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  // Other files of the dev server change while this runs; keep Vite's HMR socket
  // from reloading the page under the test (it is answered here, never forwarded).
  await page.routeWebSocket(/\/\/localhost:\d+\//, () => {});
  page.on('console', (m) => { if (m.type() === 'error' && !/status of (404|503)/.test(m.text())) errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('response', (r) => { if (r.status() >= 400 && !/\/intro\/.*\.gif/.test(r.url())) missing.push(`${r.status()} ${r.url().replace(BASE, '')} [${phase.name} +${Date.now() - phase.at}ms]`); });
  let loads = 0;
  page.on('load', () => { if (++loads > 1) reloads++; });
  // Also after a reload.
  await page.addInitScript({ content: HELPERS });
}
const res = {};
const ok = (name, cond, detail) => { res[name] = cond ? 'OK' : `FAIL ${JSON.stringify(detail)}`; console.log(`${name}: ${res[name]}`); };
// map.loaded, but not for ever (a run must end with a report).
const mapLoaded = () => page.evaluate(() => Promise.race([document.getElementById('map').loaded.then(() => true), new Promise((r) => setTimeout(() => r(false), 30000))]));
const ev = (fn, arg) => page.evaluate(fn, arg);
const dismissIntro = () => ev(() => document.querySelector('[data-intro-close]')?.click());
const waitFor = (fn, arg, timeout = 90000) => page.waitForFunction(fn, arg, { timeout, polling: 250 }).then(() => true, () => false);
const nav = async (path) => {
  setPhase(`nav ${path}`);
  await page.click(`.desktop-sidebar a[href="${path}"]`);
  await page.waitForFunction((p) => location.pathname === p, path);
  await page.waitForTimeout(500);
  await dismissIntro();
};
const statsDone = () => waitFor(() => {
  const s = document.querySelector('[data-testid="stats"]');
  return s && !s.hidden && s.dataset.addedMs !== '' && document.getElementById('boston-loading').hidden;
});
const shot = (name) => page.screenshot({ path: `${out}/${name}.png` });
// In-page helpers: the map, its element's box, and a geo point's page coordinates.
const HELPERS = `
  window.__m = () => document.getElementById('map');
  window.__xy = (p) => { const m = __m(); const o = m.controller.holder.toScreenOffset(p); const r = m.getBoundingClientRect(); return { x: r.left + o.x, y: r.top + o.y }; };
  // Ids of loading overlays that have been shown at some point.
  window.__shown = new Set();
  new MutationObserver((records) => { for (const r of records) if (r.target.id && /loading/.test(r.target.id) && !r.target.hidden) __shown.add(r.target.id); })
    .observe(document, { subtree: true, attributes: true, attributeFilter: ['hidden'] });
  window.__visible = (b) => getComputedStyle(b).visibility === 'visible';
  window.__clear = (pt) => { const panel = document.querySelector('.control-panel')?.getBoundingClientRect(); const r = __m().getBoundingClientRect();
    return pt.x > r.left + 20 && pt.x < r.right - 60 && pt.y > r.top + 60 && pt.y < r.bottom - 40 && !(panel && pt.x < panel.right + 10 && pt.y > panel.top - 10); };
`;
const helpers = async () => {};
await openPage();

// ================================================================ boston-buildings (ja)
await page.goto(`${BASE}/maplibre/boston-buildings/ja`);
console.log('map loaded', page.url(), await mapLoaded());
await dismissIntro(); await helpers();
const loadingSeen = await waitFor(() => __shown.has('boston-loading'), null, 5000);
ok('buildings: loading overlay shown while loading', loadingSeen, null);
ok('buildings: loaded', await statsDone(), await ev(() => document.querySelector('.control-panel').innerText));
const b1 = await ev(() => {
  const m = __m(); const states = [...document.getElementById('boston-polygons').states];
  return { n: states.length, on: states.filter((s) => m.controller.hasPolygon(s)).length,
    stats: document.querySelector('[data-stats-text]').textContent, timing: document.querySelector('[data-testid="timing"]').textContent,
    attribution: document.querySelector('[data-attribution]').textContent, legend: document.querySelector('[data-land-use-legend]').hidden,
    areas: document.querySelector('[data-areas]').hidden, active: [...document.querySelectorAll('.control-panel button.active')].map((b) => b.textContent),
    zoom: m.state.cameraPosition.zoom, lat: m.state.cameraPosition.position.latitude };
});
ok('buildings: polygons on map', b1.n === 605 && b1.on === 605, b1);
ok('buildings: ja stats', b1.stats === 'ポリゴン 605 個・頂点 6,036 個' && /^読み込み \d+ ms・state 作成 \d+ ms・次のフレームまで \d+ ms$/.test(b1.timing), b1);
ok('buildings: camera / buttons / legend', Math.abs(b1.zoom - 16) < 0.01 && Math.abs(b1.lat - 42.35545) < 1e-4 && b1.legend && !b1.areas
  && b1.active.join('|') === 'Downtown|0.8 × 1.1 km' && b1.attribution.includes('Overture'), b1);
// Tap the biggest polygon whose centre is on screen.
const bTarget = await ev(() => {
  const states = [...document.getElementById('boston-polygons').states];
  const box = (s) => { const la = s.points.map((p) => p.latitude), ln = s.points.map((p) => p.longitude);
    return { s, area: (Math.max(...la) - Math.min(...la)) * (Math.max(...ln) - Math.min(...ln)), c: { latitude: (Math.max(...la) + Math.min(...la)) / 2, longitude: (Math.max(...ln) + Math.min(...ln)) / 2 } }; };
  const inside = (pt, ring) => { let c = false; for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const a = ring[i], b = ring[j]; if ((a.latitude > pt.latitude) !== (b.latitude > pt.latitude) && pt.longitude < (b.longitude - a.longitude) * (pt.latitude - a.latitude) / (b.latitude - a.latitude) + a.longitude) c = !c; } return c; };
  const cands = states.map(box).filter((b) => inside(b.c, b.s.points) && __clear(__xy(b.c))).sort((a, b) => b.area - a.area);
  const t = cands[0]; const xy = __xy(t.c);
  // An empty spot: a grid point inside no polygon.
  let empty = null;
  const r = __m().getBoundingClientRect();
  for (let y = r.top + 80; y < r.bottom - 60 && !empty; y += 23) for (let x = r.left + 700; x < r.right - 80 && !empty; x += 23) {
    const g = __m().controller.holder.fromScreenOffsetSync({ x: x - r.left, y: y - r.top });
    if (g && !states.some((s) => inside(g, s.points))) {
      // keep 8px away from any polygon vertex-box
      empty = { x, y };
    }
  }
  return { id: t.s.id, ...xy, fill: t.s.fillColor, empty };
});
await page.mouse.click(bTarget.x, bTarget.y);
await page.waitForTimeout(800);
const bTap = await ev((id) => {
  const tap = document.querySelector('[data-testid="tap"]'); const bubble = document.getElementById('boston-polygon-bubble');
  const state = [...document.getElementById('boston-polygons').states].find((s) => s.id === id);
  return { hidden: tap.hidden, id: tap.dataset.id, text: tap.textContent, bubble: __visible(bubble), rows: bubble.querySelectorAll('tr').length,
    table: bubble.innerText, fill: state.fillColor };
}, bTarget.id);
ok('buildings: tap a polygon', !bTap.hidden && bTap.id === bTarget.id && bTap.bubble && bTap.rows >= 3 && bTap.fill === 'rgba(37, 99, 235, 0.85)'
  && /面積/.test(bTap.table), { bTap, bTarget });
await shot('buildings-ja-tap');
if (bTarget.empty) {
  await page.mouse.click(bTarget.empty.x, bTarget.empty.y);
  await page.waitForTimeout(600);
  const bMiss = await ev((id) => ({ text: document.querySelector('[data-testid="tap"]').textContent, id: document.querySelector('[data-testid="tap"]').dataset.id,
    bubble: __visible(document.getElementById('boston-polygon-bubble')),
    fill: [...document.getElementById('boston-polygons').states].find((s) => s.id === id).fillColor }), bTarget.id);
  ok('buildings: tap nothing', bMiss.text === 'ここに建物はありません' && bMiss.id === '' && !bMiss.bubble && bMiss.fill === bTarget.fill, bMiss);
} else ok('buildings: tap nothing', false, 'no empty spot found (holder.fromScreenOffset?)');
// Area 3.2 x 4.4 km
await page.click('[data-testid="area-2"]');
await page.waitForTimeout(1500);
const b2 = await ev(() => { const m = __m(); const states = [...document.getElementById('boston-polygons').states];
  return { n: states.length, on: states.filter((s) => m.controller.hasPolygon(s)).length, active: document.querySelector('[data-testid="area-2"]').classList.contains('active') }; });
ok('buildings: area 2', b2.n > 605 && b2.on === b2.n && b2.active, b2);
// City parcels
await page.click('[data-testid="data-parcels"]');
await page.waitForTimeout(300);
ok('buildings: parcels loaded', await statsDone(), await ev(() => document.querySelector('.control-panel').innerText));
const b3 = await ev(() => { const m = __m(); const states = [...document.getElementById('boston-polygons').states];
  return { n: states.length, sample: states.filter((_, i) => i % 97 === 0).every((s) => m.controller.hasPolygon(s)),
    legend: !document.querySelector('[data-land-use-legend]').hidden, areas: document.querySelector('[data-areas]').hidden,
    attribution: document.querySelector('[data-attribution]').textContent, overlayHidden: document.getElementById('boston-loading').hidden }; });
ok('buildings: parcels on map + legend', b3.n > 90000 && b3.sample && b3.legend && b3.areas && b3.attribution.includes('Property Assessment') && b3.overlayHidden, b3);
await shot('buildings-ja-parcels');
const prevPolygon = await page.evaluateHandle(() => [...document.getElementById('boston-polygons').states][0]);
const mapBefore = await page.evaluateHandle(() => document.getElementById('map'));

// ================================================================ boston-roads (ja), via the sidebar
await nav('/maplibre/boston-roads/ja'); await helpers();
ok('roads: loaded', await statsDone(), await ev(() => document.querySelector('.control-panel').innerText));
const r1 = await ev(([before, poly]) => {
  const m = __m(); const states = [...document.getElementById('boston-roads').states];
  return { same: m === before, polygonGone: !m.controller.hasPolygon(poly), bubbleGone: !document.getElementById('boston-polygon-bubble'),
    n: states.length, on: states.filter((s) => m.controller.hasPolyline(s)).length,
    stats: document.querySelector('[data-stats-text]').textContent, added: document.querySelector('[data-added-text]').textContent,
    tiling: document.querySelector('[data-testid="stats"]').dataset.tiling, counts: document.querySelector('[data-count="local"]').textContent,
    attribution: document.querySelector('[data-attribution]').textContent };
}, [mapBefore, prevPolygon]);
ok('nav buildings -> roads: map persisted, polygons gone', r1.same && r1.polygonGone && r1.bubbleGone, r1);
ok('roads: polylines on map', r1.n > 50000 && r1.on === r1.n, r1);
ok('roads: ja stats / legend / attribution', /^道路 [\d,]+ 本・頂点 [\d,]+ 個$/.test(r1.stats) && /^タイル: 全 onAdded まで \d+ ms/.test(r1.added)
  && r1.tiling === 'tiles' && /^[\d,]+$/.test(r1.counts) && r1.attribution.includes('TomTom'), r1);
// Tap a highway: the middle vertex of the longest highway on screen.
const rTarget = await ev(() => {
  const states = [...document.getElementById('boston-roads').states].filter((s) => s.strokeWidth === 5);
  for (const s of states) {
    for (let i = 1; i < s.points.length; i++) {
      const a = s.points[i - 1], b = s.points[i];
      const mid = { latitude: (a.latitude + b.latitude) / 2, longitude: (a.longitude + b.longitude) / 2 };
      const xy = __xy(mid);
      const pa = __xy(a), pb = __xy(b);
      if (__clear(xy) && Math.hypot(pa.x - pb.x, pa.y - pb.y) > 30) return { id: s.id, ...xy };
    }
  }
  return null;
});
// The road tiles' layer comes a few seconds after the list when the previous page
// left 100,000 parcels to take off; tap once it is on the map.
await waitFor(() => !!document.getElementById('map').controller.holder.map.getLayer('mc-raster-lyr-mc-polyline-tiles'), null, 30000);
await page.waitForTimeout(1500);
for (let i = 0; i < 3; i++) {
  await page.mouse.click(rTarget.x, rTarget.y);
  await page.waitForTimeout(800);
  if (await ev(() => !document.querySelector('[data-testid="tap"]').hidden)) break;
}
const rTap = await ev(() => { const tap = document.querySelector('[data-testid="tap"]'); const b = document.getElementById('boston-road-bubble');
  return { hidden: tap.hidden, id: tap.dataset.id, text: tap.textContent, bubble: __visible(b), table: b.innerText }; });
ok('roads: tap a road', !rTap.hidden && (rTap.id ?? '').startsWith('road-') && rTap.bubble && /種別/.test(rTap.table) && /長さ/.test(rTap.table), { rTap, rTarget });
await shot('roads-ja-tap');
// Tap the water east of the harbour (no road).
const water = await ev(() => __xy({ latitude: 42.3560, longitude: -71.0430 }));
await page.mouse.click(water.x, water.y);
await page.waitForTimeout(600);
const rMiss = await ev(() => ({ text: document.querySelector('[data-testid="tap"]').textContent, bubble: __visible(document.getElementById('boston-road-bubble')) }));
ok('roads: tap nothing closes the bubble', rMiss.text === 'ここに道路はありません' && !rMiss.bubble, rMiss);
// Native
await page.click('[data-testid="tiling-native"]');
const nativeDone = await waitFor(() => { const s = document.querySelector('[data-testid="stats"]'); return s.dataset.tiling === 'native' && s.dataset.round === '2' && s.dataset.addedMs !== '' && document.getElementById('boston-loading').hidden; });
const r2 = await ev(() => { const m = __m(); const states = [...document.getElementById('boston-roads').states];
  return { on: states.filter((_, i) => i % 50 === 0).every((s) => m.controller.hasPolyline(s)), added: document.querySelector('[data-added-text]').textContent,
    active: document.querySelector('[data-testid="tiling-native"]').classList.contains('active'), tiling: m.params?.polylineTilingOptions?.enabled }; });
ok('roads: native', nativeDone && r2.on && /^ネイティブ: 全 onAdded まで/.test(r2.added) && r2.active, r2);
await shot('roads-ja-native');
const prevRoad = await page.evaluateHandle(() => [...document.getElementById('boston-roads').states][0]);

// ================================================================ boston-trees (ja)
await nav('/maplibre/boston-trees/ja'); await helpers();
ok('trees: loaded', await statsDone(), await ev(() => document.querySelector('.control-panel').innerText));
const t1 = await ev(([before, road]) => {
  const m = __m(); const states = [...document.getElementById('boston-trees').states];
  return { same: m === before, roadGone: !m.controller.hasPolyline(road), n: states.length, on: states.filter((s) => m.controller.hasCircle(s)).length,
    stats: document.querySelector('[data-stats-text]').textContent, added: document.querySelector('[data-added-text]').textContent,
    attribution: document.querySelector('[data-attribution]').textContent, tiling: document.querySelector('[data-testid="stats"]').dataset.tiling };
}, [mapBefore, prevRoad]);
ok('nav roads -> trees: map persisted, roads gone', t1.same && t1.roadGone, t1);
ok('trees: circles on map + ja stats', t1.n === 52028 && t1.on === t1.n && t1.stats === '木 52,028 本' && /^タイル: 全 onAdded まで/.test(t1.added)
  && t1.tiling === 'tiles' && t1.attribution.includes('BPRD'), t1);
// Tap the biggest tree on screen.
const tTarget = await ev(() => {
  const states = [...document.getElementById('boston-trees').states].filter((s) => __clear(__xy(s.center))).sort((a, b) => b.radiusMeters - a.radiusMeters);
  return { id: states[0].id, ...__xy(states[0].center) };
});
await waitFor(() => !!document.getElementById('map').controller.holder.map.getLayer('mc-raster-lyr-mc-circle-tiles'), null, 30000);
await page.waitForTimeout(1500);
for (let i = 0; i < 3; i++) {
  await page.mouse.click(tTarget.x, tTarget.y);
  await page.waitForTimeout(800);
  if (await ev(() => !document.querySelector('[data-testid="tap"]').hidden)) break;
}
const tTap = await ev(() => { const tap = document.querySelector('[data-testid="tap"]'); const b = document.getElementById('boston-tree-bubble');
  return { id: tap.dataset.id, text: tap.textContent, bubble: __visible(b), table: b.innerText }; });
ok('trees: tap a tree', (tTap.id ?? '').startsWith('tree-') && tTap.bubble && /樹冠の半径/.test(tTap.table), { tTap, tTarget });
await shot('trees-ja-tap');
const water2 = await ev(() => __xy({ latitude: 42.3560, longitude: -71.0430 }));
await page.mouse.click(water2.x, water2.y);
await page.waitForTimeout(600);
const tMiss = await ev(() => ({ text: document.querySelector('[data-testid="tap"]').textContent, bubble: __visible(document.getElementById('boston-tree-bubble')) }));
ok('trees: tap nothing', tMiss.text === 'ここに木はありません' && !tMiss.bubble, tMiss);
await page.click('[data-testid="tiling-native"]');
const tNative = await waitFor(() => { const s = document.querySelector('[data-testid="stats"]'); return s.dataset.tiling === 'native' && s.dataset.round === '2' && s.dataset.addedMs !== '' && document.getElementById('boston-loading').hidden; });
ok('trees: native', tNative, await ev(() => document.querySelector('[data-testid="stats"]').innerText));
await shot('trees-ja-native');
const prevTree = await page.evaluateHandle(() => [...document.getElementById('boston-trees').states][0]);

// ================================================================ antenna-horizons (ja)
await nav('/maplibre/antenna-horizons/ja'); await helpers();
// Prepared (status), then every circle registered, then the loading overlay down.
const aLoaded = await waitFor(() => /^723,800 \/ 723,800 circles$/.test(document.querySelector('[data-antenna-status]').textContent), null, 180000)
  && await waitFor(() => { const m = document.getElementById('map'); return [...document.getElementById('antenna-circles').states].filter((_, i) => i % 1000 === 0).every((s) => m.controller.hasCircle(s)); }, null, 120000);
await page.waitForTimeout(300);
const aOverlayDone = await waitFor(() => document.getElementById('antenna-loading').hidden, null, 120000);
const a1 = await ev(([before, tree]) => {
  const m = __m(); const states = [...document.getElementById('antenna-circles').states];
  return { same: m === before, treeGone: !m.controller.hasCircle(tree), n: states.length, sample: states.filter((_, i) => i % 1000 === 0).every((s) => m.controller.hasCircle(s)),
    status: document.querySelector('[data-antenna-status]').textContent, card: !!document.querySelector('.below-map-slot .below-map-card'),
    zoom: m.state.cameraPosition.zoom, tilingReset: true };
}, [mapBefore, prevTree]);
ok('nav trees -> antennas: map persisted, trees gone', a1.same && a1.treeGone, a1);
ok('antennas: circles on map', aLoaded && aOverlayDone && a1.n === 723800 && a1.sample && a1.card && Math.abs(a1.zoom - 4) < 0.01, a1);
await shot('antennas-ja');
await page.click('[data-carrier="0"]');
const aShown = await waitFor(() => !document.getElementById('antenna-loading').hidden, null, 5000);
const aHidden = await waitFor(() => document.getElementById('antenna-loading').hidden, null, 120000);
ok('antennas: loading overlay while the filtered list goes on', aShown && aHidden, { aShown, aHidden });
const a2 = await ev(() => { const states = [...document.getElementById('antenna-circles').states];
  const b = document.querySelector('[data-carrier="0"]');
  return { n: states.length, status: document.querySelector('[data-antenna-status]').textContent, pressed: b.getAttribute('aria-pressed'), opacity: b.style.opacity,
    noAtt: states.every((s) => s.fillColor !== 'rgba(37,99,235,0.65)') }; });
ok('antennas: carrier toggle', a2.n < 723800 && a2.n > 0 && a2.pressed === 'false' && a2.opacity === '0.45' && a2.noAtt && a2.status.startsWith(a2.n.toLocaleString('en-US')), a2);
// Zoom to one cell and tap it.
const cell = await ev(() => { const s = [...document.getElementById('antenna-circles').states][1234];
  __m().state.moveCameraTo(__m().state.cameraPosition.copy({ position: s.center, zoom: 13 }), 0); return { id: s.id }; });
await page.waitForTimeout(3000);
const cellXy = await ev((id) => __xy([...document.getElementById('antenna-circles').states].find((s) => s.id === id).center), cell.id);
await page.mouse.click(cellXy.x, cellXy.y);
await page.waitForTimeout(800);
const aTap = await ev(() => { const b = document.getElementById('antenna-bubble'); return { bubble: __visible(b), text: b.innerText }; });
ok('antennas: tap a cell', aTap.bubble && /Display radius: 500 m/.test(aTap.text) && /(T-Mobile|Verizon|Others)/.test(aTap.text), aTap);
await shot('antennas-ja-tap');
await page.mouse.click(cellXy.x + 300, cellXy.y - 150);
await page.waitForTimeout(600);
ok('antennas: map click closes', !(await ev(() => __visible(document.getElementById('antenna-bubble')))), null);
setPhase('alaska');
await page.click('[data-antenna-alaska]');
await page.waitForTimeout(800);
const a3 = await ev(() => { const p = __m().state.cameraPosition; return { lat: p.position.latitude, zoom: p.zoom, label: document.querySelector('[data-antenna-alaska]').textContent }; });
ok('antennas: Alaska', Math.abs(a3.lat - 64) < 0.01 && Math.abs(a3.zoom - 5) < 0.01 && a3.label === 'US overview', a3);
const prevCell = await page.evaluateHandle(() => [...document.getElementById('antenna-circles').states][0]);

// ================================================================ ground-image (ja)
await nav('/maplibre/ground-image/ja'); await helpers();
await page.waitForTimeout(2000);
const g1 = await ev(([before, cellState]) => {
  const m = __m(); const img = document.getElementById('ground-image').state; const frame = document.getElementById('groundimage-frame').state;
  const markers = [...document.getElementById('ground-image-corners').states];
  return { same: m === before, cellGone: !m.controller.hasCircle(cellState), image: m.controller.hasGroundImage(img), frame: m.controller.hasPolyline(frame),
    markers: markers.filter((s) => m.controller.hasMarker(s)).map((s) => s.id), opacity: img.opacity, loadingHidden: document.getElementById('ground-image-loading').hidden,
    lat: m.state.cameraPosition.position.latitude, zoom: m.state.cameraPosition.zoom, onMapClick: m.onMapClick };
}, [mapBefore, prevCell]);
ok('nav antennas -> ground image: persisted, cells gone, map click cleared', g1.same && g1.cellGone && g1.onMapClick === null, g1);
ok('ground image: overlays', g1.image && g1.frame && g1.markers.join() === 'south_west,north_east' && g1.opacity === 1 && g1.loadingHidden
  && Math.abs(g1.lat + 26.479235) < 1e-4 && Math.abs(g1.zoom - 15) < 0.01, g1);
await ev(() => { const i = document.querySelector('#ground-image-opacity input'); i.value = '0.4'; i.dispatchEvent(new Event('input')); });
ok('ground image: opacity slider', (await ev(() => document.getElementById('ground-image').state.opacity)) === 0.4, null);
// Drag NE by (+60, -40) px.
const ne = await ev(() => __xy([...document.getElementById('ground-image-corners').states].find((s) => s.id === 'north_east').position));
await page.mouse.move(ne.x, ne.y - 15);
await page.mouse.down();
for (let i = 1; i <= 10; i++) { await page.mouse.move(ne.x + 6 * i, ne.y - 15 - 4 * i); await page.waitForTimeout(30); }
await page.mouse.up();
await page.waitForTimeout(500);
const g2 = await ev(() => { const img = document.getElementById('ground-image').state; const frame = document.getElementById('groundimage-frame').state;
  const ne = [...document.getElementById('ground-image-corners').states].find((s) => s.id === 'north_east').position;
  return { ne: { lat: ne.latitude, lng: ne.longitude }, bounds: { lat: img.bounds.northEast.latitude, lng: img.bounds.northEast.longitude }, frame0: { lat: frame.points[0].latitude, lng: frame.points[0].longitude } }; });
ok('ground image: drag NE moves bounds + frame', g2.ne.lat > -26.473569 + 1e-4 && g2.ne.lng > 31.31288 + 1e-4
  && Math.abs(g2.bounds.lat - g2.ne.lat) < 1e-9 && Math.abs(g2.frame0.lat - g2.ne.lat) < 1e-9 && Math.abs(g2.frame0.lng - g2.ne.lng) < 1e-9, g2);
const centre = await ev(() => { const b = document.getElementById('ground-image').state.bounds;
  return __xy({ latitude: (b.southWest.latitude * 0.3 + b.northEast.latitude * 0.7), longitude: (b.southWest.longitude * 0.3 + b.northEast.longitude * 0.7) }); });
await page.mouse.click(centre.x, centre.y);
await page.waitForTimeout(500);
const toast = await ev(() => document.getElementById('toast-stack').innerText);
ok('ground image: click toast', toast.includes('Ground image clicked.'), toast);
await shot('ground-image-ja');
const prevImage = await page.evaluateHandle(() => document.getElementById('ground-image').state);

// ================================================================ raster-layer (ja)
await nav('/maplibre/raster-layer/ja'); await helpers();
await page.waitForTimeout(2500);
const ra1 = await ev(([before, image]) => {
  const m = __m(); const r = document.getElementById('gsi-raster').state;
  return { same: m === before, imageGone: !m.controller.hasGroundImage(image), on: m.controller.hasRasterLayer(r), opacity: r.opacity, template: r.source.template,
    attribution: document.querySelector('.mc-map-attribution')?.textContent ?? '', zoom: m.state.cameraPosition.zoom };
}, [mapBefore, prevImage]);
ok('nav ground image -> raster: persisted, image gone', ra1.same && ra1.imageGone, ra1);
ok('raster: layer + relief attribution', ra1.on && ra1.opacity === 0.75 && ra1.template.includes('/relief/') && ra1.attribution.includes('地理院タイル')
  && ra1.attribution.includes('海域部は海上保安庁海洋情報部'), ra1);
await shot('raster-ja-relief');
await page.selectOption('#gsi-layer-select', 'standard');
await page.waitForTimeout(2500);
const ra2 = await ev(() => { const m = __m(); const r = document.getElementById('gsi-raster').state;
  return { on: m.controller.hasRasterLayer(r), template: r.source.template, max: r.source.maxZoom, attribution: document.querySelector('.mc-map-attribution')?.textContent ?? '' }; });
ok('raster: standard + its attribution', ra2.on && ra2.template.includes('/std/') && ra2.max === 18 && ra2.attribution.includes('地理院タイル')
  && ra2.attribution.includes('GEBCO') && !ra2.attribution.includes('海域部は'), ra2);
await ev(() => { const i = document.querySelector('#raster-opacity input'); i.value = '0.3'; i.dispatchEvent(new Event('input')); });
ok('raster: opacity slider', (await ev(() => document.getElementById('gsi-raster').state.opacity)) === 0.3, null);
await shot('raster-ja-standard');
const prevRaster = await page.evaluateHandle(() => document.getElementById('gsi-raster').state);

// Back to the buildings page: the raster and its attribution go.
await nav('/maplibre/boston-buildings/ja'); await helpers();
const back = await ev(([before, raster]) => { const m = __m();
  return { same: m === before, rasterGone: !m.controller.hasRasterLayer(raster), attribution: document.querySelector('.mc-map-attribution')?.textContent ?? '' }; }, [mapBefore, prevRaster]);
ok('nav raster -> buildings: raster + attribution gone', back.same && back.rasterGone && !back.attribution.includes('地理院'), back);
ok('buildings (revisit): loaded again', await statsDone(), null);

// ================================================================ English, each page loaded directly
const en = {};
for (const [id, check] of [
  ['boston-buildings', () => { const s = document.querySelector('[data-testid="stats"]'); return !s.hidden && s.dataset.addedMs !== '' && document.querySelector('[data-stats-text]').textContent === '605 polygons, 6,036 vertices'; }],
  ['boston-roads', () => /^[\d,]+ roads, [\d,]+ vertices$/.test(document.querySelector('[data-stats-text]').textContent) && /^Tiles: every onAdded/.test(document.querySelector('[data-added-text]').textContent)],
  ['boston-trees', () => document.querySelector('[data-stats-text]').textContent === '52,028 trees' && /^Tiles: every onAdded/.test(document.querySelector('[data-added-text]').textContent)],
  ['antenna-horizons', () => document.querySelector('[data-antenna-status]').textContent === '723,800 / 723,800 circles'],
  ['ground-image', () => { const m = document.getElementById('map'); return m.controller?.hasGroundImage(document.getElementById('ground-image').state) && document.querySelector('.control-panel-title').textContent === 'Ground Image'; }],
  ['raster-layer', () => { const m = document.getElementById('map'); return m.controller?.hasRasterLayer(document.getElementById('gsi-raster').state) && document.querySelector('.control-panel-title').textContent === 'Raster Layer'
    && (document.querySelector('.mc-map-attribution')?.textContent ?? '').includes('地理院タイル'); }],
]) {
  setPhase(`goto ${id}/en`);
  console.log('goto', id);
  // A fresh tab each: a long run's tab got slow to leave the 723,800-circle page.
  await openPage();
  await page.goto(`${BASE}/maplibre/${id}/en`, { timeout: 60000 });
  console.log('map loaded', page.url(), await mapLoaded());
  await dismissIntro();
  en[id] = await waitFor(check, null, 180000);
  await page.waitForTimeout(1500);
  await shot(`${id}-en`);
}
ok('en: every page', Object.values(en).every(Boolean), en);

// ?probeHeaders=1 on the raster page: probe layer only, no controls.
await openPage();
await page.goto(`${BASE}/maplibre/raster-layer/en?probeHeaders=1`);
console.log('map loaded', page.url(), await mapLoaded());
await page.waitForTimeout(1500);
const probe = await ev(() => { const m = document.getElementById('map'); const p = document.getElementById('mc-header-probe');
  return { probe: !!p && m.controller.hasRasterLayer(p.state), gsi: !!document.getElementById('gsi-raster'), panel: document.getElementById('raster-layer-controls').hidden,
    ua: p?.state.userAgent, header: p?.state.extraHeaders?.['X-MapConductor-Test'] }; });
ok('raster: ?probeHeaders=1', probe.probe && !probe.gsi && probe.panel && probe.ua === 'MapConductorRasterHeaderProbe/1.0' && probe.header === 'mapconductor-probe', probe);
// The probe's tiles are expected to 404 on the dev server.
const unexpected = missing.filter((m) => !m.includes('/__mc-header-probe/'));

res.errors = errors;
res.fullReloads = reloads;
// Failed requests other than the probe's (404 on the dev server); the console line for each is not repeated in `errors`.
res.failedRequests = unexpected;
console.log(JSON.stringify(res, null, 2));
await browser.close();
