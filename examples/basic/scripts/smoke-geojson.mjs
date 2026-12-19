// Layer extension pages (kml-layer / geojson-layer / gbif-japan):
// node scripts/smoke-geojson.mjs <screenshot dir>. BASE defaults to the dev server.
//
// gbif-japan needs a MapConductor query proxy. None runs here, so the page is
// checked twice: as it is (the Vue page in dev asks http://localhost:8080 and
// shows the fetch error), and with the proxy and GBIF's species API answered
// by this script (cells drawn, a tap lists species).
import { chromium } from 'playwright';
const BASE = process.env.BASE ?? 'http://localhost:4393';
const out = process.argv[2] ?? '.';
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const errors = [];
const missing = [];
let page = null;
let reloads = 0;
let expectedLoads = 0;
const goto = (url) => { expectedLoads++; return page.goto(url); };
/** Console errors expected while no proxy runs (Chrome logs the refused connection). */
let allowRefused = false;

async function openPage() {
  if (page) await Promise.race([page.close(), new Promise((r) => setTimeout(r, 10000))]);
  page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  // Keep Vite's HMR socket from reloading the page under the test.
  await page.routeWebSocket(/.*/, () => {});
  page.on('console', (m) => {
    if (m.type() !== 'error') return;
    const text = m.text();
    if (/status of 404/.test(text) && /intro/.test(m.location()?.url ?? '')) return;
    // Vite re-optimising deps after another package changed (transient, the page reloads).
    if (/504 \(Outdated Optimize Dep\)/.test(text)) return;
    if (allowRefused && /ERR_CONNECTION_REFUSED|Failed to load resource: net::/.test(text)) return;
    errors.push(text);
  });
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('response', (r) => { if (r.status() >= 400 && !/\/intro\/.*\.gif/.test(r.url()) && r.statusText() !== 'Outdated Optimize Dep') missing.push(`${r.status()} ${r.url().replace(BASE, '')}`); });
  // Loads other than this script's page.goto (HMR / Vite re-optimising reloads).
  page.on('load', () => { if (expectedLoads > 0) expectedLoads--; else reloads++; });
  await page.addInitScript({ content: HELPERS });
}

const res = {};
const ok = (name, cond, detail) => { res[name] = cond ? 'OK' : `FAIL ${JSON.stringify(detail)}`; console.log(`${name}: ${res[name]}`); };
const ev = (fn, arg) => page.evaluate(fn, arg);
const mapLoaded = () => ev(() => Promise.race([document.getElementById('map').loaded.then(() => true), new Promise((r) => setTimeout(() => r(false), 30000))]));
const dismissIntro = () => ev(() => document.querySelector('[data-intro-close]')?.click());
const waitFor = (fn, arg, timeout = 60000) => page.waitForFunction(fn, arg, { timeout, polling: 250 }).then(() => true, () => false);
const shot = (name) => page.screenshot({ path: `${out}/${name}.png` });
const nav = async (path) => {
  await page.click(`.desktop-sidebar a[href="${path}"]`);
  await page.waitForFunction((p) => location.pathname === p, path);
  await page.waitForTimeout(500);
  await dismissIntro();
};
const HELPERS = `
  window.__m = () => document.getElementById('map');
  window.__xy = (p) => { const m = __m(); const o = m.controller.holder.toScreenOffset(p); const r = m.getBoundingClientRect(); return { x: r.left + o.x, y: r.top + o.y }; };
  window.__visible = (el) => getComputedStyle(el).visibility === 'visible';
  window.__onMap = (id) => { const el = document.getElementById(id); return !!el?.rasterState && __m().controller.hasRasterLayer(el.rasterState); };
  // Pixels of a PNG (base64) that differ from another, and the colour at points.
  window.__pixels = async (b64) => { const bmp = await createImageBitmap(await (await fetch('data:image/png;base64,' + b64)).blob());
    const c = new OffscreenCanvas(bmp.width, bmp.height); const g = c.getContext('2d'); g.drawImage(bmp, 0, 0); return g.getImageData(0, 0, bmp.width, bmp.height); };
  window.__diff = async (a, b) => { const A = await __pixels(a), B = await __pixels(b); let n = 0;
    for (let i = 0; i < A.data.length; i += 4) if (Math.abs(A.data[i] - B.data[i]) + Math.abs(A.data[i + 1] - B.data[i + 1]) + Math.abs(A.data[i + 2] - B.data[i + 2]) > 60) n++; return n; };
`;
/** Map pixels that change when the layer is hidden: proves the tiles draw. */
async function drawnPixels(layerId) {
  const box = await ev(() => { const r = __m().getBoundingClientRect(); return { x: r.left, y: r.top, width: r.width, height: r.height }; });
  // The control panel is over the map: leave it out.
  const panel = await ev(() => document.querySelector('.control-panel')?.getBoundingClientRect().right ?? 0);
  const clip = { x: Math.max(box.x, panel + 10), y: box.y + 10, width: box.x + box.width - Math.max(box.x, panel + 10) - 10, height: box.height - 20 };
  const on = (await page.screenshot({ clip })).toString('base64');
  await ev((id) => { const l = document.getElementById(id); l.state.visible = false; l.refresh(); }, layerId);
  await page.waitForTimeout(1200);
  const off = (await page.screenshot({ clip })).toString('base64');
  await ev((id) => { const l = document.getElementById(id); l.state.visible = true; l.refresh(); }, layerId);
  await page.waitForTimeout(1200);
  return ev(([a, b]) => __diff(a, b), [on, off]);
}
async function click(point) {
  const xy = await ev((p) => __xy(p), point);
  await page.mouse.click(xy.x, xy.y);
  await page.waitForTimeout(700);
}
const bubbleOf = (id) => ev((id) => { const b = document.getElementById(id); return { shown: __visible(b), text: b.innerText,
  rows: [...b.querySelectorAll('tbody tr')].map((tr) => [...tr.children].map((td) => td.textContent)) }; }, id);

await openPage();
for (const lang of ['en', 'ja']) {
  // ============================================================== kml-layer
  await goto(`${BASE}/maplibre/kml-layer/${lang}`);
  console.log('map loaded', page.url(), await mapLoaded());
  await dismissIntro();
  ok(`kml ${lang}: parsed and on the map`, await waitFor(() => __onMap('kml-layer') && document.getElementById('kml-layer').features.length === 5
    && !document.querySelector('[data-kml-ready]').hidden), await ev(() => document.querySelector('.control-panel').innerText));
  const k0 = await ev(() => ({ note: document.querySelector('.control-panel').innerText, cam: __m().state.cameraPosition,
    stroke: document.getElementById('kml-layer').state.strokeWidth }));
  ok(`kml ${lang}: panel / camera`, (lang === 'en' ? /KML Layer[\s\S]*Parsed from sample\.kml\. Tap a feature/ : /KML レイヤー[\s\S]*sample\.kml を解析しました/).test(k0.note)
    && Math.abs(k0.cam.zoom - 13) < 0.01 && Math.abs(k0.cam.position.latitude - 35.685) < 1e-4 && k0.stroke === 3, k0);
  await page.waitForTimeout(1500);
  ok(`kml ${lang}: tiles draw`, (await drawnPixels('kml-layer')) > 2000, null);
  await shot(`kml-${lang}`);
  // The point (Tokyo Station): name / description / ExtendedData.
  await click({ latitude: 35.681, longitude: 139.767 });
  const kp = await bubbleOf('kml-layer-bubble');
  const sorted = (rows) => JSON.stringify([...rows].sort((a, b) => a[0].localeCompare(b[0])));
  ok(`kml ${lang}: tap point`, kp.shown && sorted(kp.rows) === sorted([['name', 'Tokyo Station'], ['description', 'A styled point placemark.'], ['category', 'station']])
    && kp.text.includes(lang === 'en' ? 'Property' : 'プロパティ'), kp);
  await shot(`kml-${lang}-point`);
  await click({ latitude: 35.678, longitude: 139.746 });
  const kg = await bubbleOf('kml-layer-bubble');
  ok(`kml ${lang}: tap polygon`, kg.shown && kg.rows[0]?.[1] === 'Imperial Palace Area', kg);
  await click({ latitude: 35.695, longitude: 139.79 });
  const kl = await bubbleOf('kml-layer-bubble');
  ok(`kml ${lang}: tap line`, kl.shown && kl.rows[0]?.[1] === 'Chuo Line (approx.)', kl);
  // Nothing there: the bubble closes.
  await click({ latitude: 35.672, longitude: 139.80 });
  ok(`kml ${lang}: tap empty closes`, !(await bubbleOf('kml-layer-bubble')).shown, null);
  await click({ latitude: 35.6705, longitude: 139.7640 });
  const kgz = await bubbleOf('kml-layer-bubble');
  ok(`kml ${lang}: tap folder point`, kgz.shown && kgz.rows[0]?.[1] === 'Ginza' && kgz.rows.length === 1, kgz);

  // ============================================================== -> geojson-layer (sidebar)
  const prevKml = await page.evaluateHandle(() => document.getElementById('kml-layer').rasterState);
  const mapBefore = await page.evaluateHandle(() => __m());
  await nav(`/maplibre/geojson-layer/${lang}`);
  ok(`geojson ${lang}: loaded from the zip`, await waitFor(() => __onMap('geojson-layer') && document.getElementById('geojson-layer').features.length > 1000
    && !document.querySelector('[data-geojson-layer-ready]').hidden), await ev(() => document.querySelector('.control-panel').innerText));
  const g0 = await ev(([before, prev]) => ({ same: __m() === before, kmlGone: !__m().controller.hasRasterLayer(prev), kmlEl: !!document.getElementById('kml-layer'),
    bubble: __visible(document.getElementById('geojson-layer-bubble')), note: document.querySelector('.control-panel').innerText, cam: __m().state.cameraPosition,
    colored: document.getElementById('geojson-layer').features.filter((f) => f.strokeColor != null).length }), [mapBefore, prevKml]);
  ok(`geojson ${lang}: same map, KML gone, panel, camera`, g0.same && g0.kmlGone && !g0.kmlEl && !g0.bubble && g0.colored > 100
    && (lang === 'en' ? /GeoJSON Layer[\s\S]*Tap a railway line/ : /GeoJSON レイヤー[\s\S]*路線をタップすると/).test(g0.note)
    && Math.abs(g0.cam.zoom - 13) < 0.01 && Math.abs(g0.cam.position.longitude - 139.77) < 1e-4, g0);
  await page.waitForTimeout(2000);
  ok(`geojson ${lang}: tiles draw`, (await drawnPixels('geojson-layer')) > 3000, null);
  await shot(`geojson-layer-${lang}`);
  // A JR line's segment midpoint well inside the view.
  const target = await ev(() => {
    const r = __m().getBoundingClientRect(); const panel = document.querySelector('.control-panel').getBoundingClientRect();
    for (const f of document.getElementById('geojson-layer').features) {
      if (f.geometry.type !== 'LineString' || !/旅客鉄道/.test(String(f.properties.N02_004))) continue;
      const c = f.geometry.coordinates; if (c.length < 2) continue;
      const a = c[0], b = c[1]; const p = { latitude: (a.latitude + b.latitude) / 2, longitude: (a.longitude + b.longitude) / 2 };
      const xy = __xy(p);
      if (xy.x > panel.right + 60 && xy.x < r.right - 80 && xy.y > r.top + 120 && xy.y < r.bottom - 80) return { p, props: f.properties };
    }
    return null;
  });
  if (target) {
    await click(target.p);
    const gb = await bubbleOf('geojson-layer-bubble');
    const labels = gb.rows.map((r) => r[0]);
    ok(`geojson ${lang}: tap a line`, gb.shown && (lang === 'en'
      ? labels.includes('Railway name') && labels.includes('Railway company') && !labels.some((l) => l.endsWith('_en'))
      // Values: Japanese on the Japanese page, the `_en` twin elsewhere.
      : labels.includes('路線名') && labels.includes('運営会社'))
      && (lang === 'en' ? /^[\x20-\x7e]+$/ : /[^\x20-\x7e]/).test(gb.rows.find((r) => r[0] === (lang === 'en' ? 'Railway company' : '運営会社'))?.[1] ?? ''), { gb, target });
    await shot(`geojson-layer-${lang}-tap`);
    await click({ latitude: 35.705, longitude: 139.81 });
    ok(`geojson ${lang}: tap elsewhere closes`, !(await bubbleOf('geojson-layer-bubble')).shown, null);
  } else ok(`geojson ${lang}: tap a line`, false, 'no JR segment on screen');

  // ============================================================== -> gbif-japan (no proxy)
  const prevGeo = await page.evaluateHandle(() => document.getElementById('geojson-layer').rasterState);
  allowRefused = true;
  await nav(`/maplibre/gbif-japan/${lang}`);
  ok(`gbif ${lang}: no proxy -> fetch error shown`, await waitFor(() => /Failed to fetch/.test(document.querySelector('[data-gbif-status]').textContent)),
    await ev(() => document.querySelector('[data-gbif-status]').textContent));
  const b0 = await ev(([before, prev]) => ({ same: __m() === before, geoGone: !__m().controller.hasRasterLayer(prev), onMap: __onMap('gbif-layer'),
    overlay: document.getElementById('gbif-loading').hidden, noEndpoint: document.querySelector('[data-gbif-no-endpoint]').hidden,
    note: document.querySelector('.control-panel').innerText, cam: __m().state.cameraPosition }), [mapBefore, prevGeo]);
  ok(`gbif ${lang}: same map, GeoJSON gone, nothing drawn, panel`, b0.same && b0.geoGone && !b0.onMap && b0.overlay && b0.noEndpoint
    && (lang === 'en' ? /Biodiversity in Japan \(GBIF\)[\s\S]*Birds[\s\S]*Records[\s\S]*One year[\s\S]*Year\s*2024[\s\S]*GBIF\.org/
      : /日本の生物の観測記録（GBIF）[\s\S]*鳥類[\s\S]*観測記録の数[\s\S]*年ごと[\s\S]*年\s*2024[\s\S]*観測データ/).test(b0.note)
    && Math.abs(b0.cam.zoom - 5) < 0.01, b0);
  await page.waitForTimeout(2500);
  await shot(`gbif-${lang}-noproxy`);
  allowRefused = false;
}

// ============================================================== gbif-japan with the proxy answered here
await openPage();
const queries = [];
// Eight geohash-3 cells around Tokyo, 100..800 records, plus the species answers.
const cells = (() => {
  const BASE32 = '0123456789bcdefghjkmnpqrstuvwxyz';
  const bounds = (hash) => { let w = -180, e = 180, s = -90, n = 90, lon = true;
    for (const ch of hash) { const v = BASE32.indexOf(ch); for (let bit = 4; bit >= 0; bit--) { const on = (v >> bit) & 1;
      if (lon) { const m = (w + e) / 2; if (on) w = m; else e = m; } else { const m = (s + n) / 2; if (on) s = m; else n = m; } lon = !lon; } }
    return [w, s, e, n]; };
  return ['xn7', 'xn6', 'xne', 'xnd', 'xn5', 'xn4', 'xnh', 'xn1'].map((cell, i) => { const [w, s, e, n] = bounds(cell);
    return { type: 'Feature', id: cell, properties: { cell, records: (i + 1) * 100, species: (i + 1) * 3 },
      geometry: { type: 'Polygon', coordinates: [[[w, s], [e, s], [e, n], [w, n], [w, s]]] } }; });
})();
await page.route('http://localhost:8080/v1/query', async (route) => {
  const body = JSON.parse(route.request().postData());
  queries.push(body);
  const species = body.aggregate.groupBy[0][0] === 'get';
  const features = species
    ? [{ type: 'Feature', properties: { species: 'Passer montanus', n: 42 }, geometry: null }, { type: 'Feature', properties: { species: 'Corvus macrorhynchos', n: 7 }, geometry: null }]
    : cells;
  await route.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' },
    body: JSON.stringify({ features, truncated: false, stats: { bytesBilled: 10485760 }, aggregate: { approximate: ['species'], spatial: 'cells' } }) });
});
await page.route('https://api.gbif.org/v1/species/match**', (route) => {
  const crow = /Corvus/.test(route.request().url());
  route.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' },
    body: JSON.stringify(crow ? { usageKey: 2, class: 'Aves', order: 'Passeriformes', family: 'Corvidae' } : { usageKey: 1, class: 'Aves', order: 'Passeriformes', family: 'Passeridae' }) });
});
await page.route('https://api.gbif.org/v1/species/*/vernacularNames**', (route) => {
  const crow = /species\/2\//.test(route.request().url());
  route.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' },
    body: JSON.stringify({ results: crow ? [{ language: 'jpn', vernacularName: 'ハシブトガラス' }, { language: 'eng', vernacularName: 'Large-billed Crow' }]
      : [{ language: 'jpn', vernacularName: 'スズメ' }, { language: 'jpn', vernacularName: 'スズメ（雀）' }, { language: 'eng', vernacularName: 'Eurasian Tree Sparrow' }] }) });
});
for (const lang of ['ja', 'en']) {
  queries.length = 0;
  await goto(`${BASE}/maplibre/gbif-japan/${lang}`);
  console.log('map loaded', page.url(), await mapLoaded());
  await dismissIntro();
  ok(`gbif proxy ${lang}: cells on the map`, await waitFor(() => __onMap('gbif-layer') && document.getElementById('gbif-layer').features.length === 8),
    await ev(() => document.querySelector('[data-gbif-status]').textContent));
  const q0 = queries[0];
  const s0 = await ev(() => ({ status: document.querySelector('[data-gbif-status]').textContent,
    fills: document.getElementById('gbif-layer').features.map((f) => f.fillColor >>> 0) }));
  ok(`gbif proxy ${lang}: query + status`, q0 && q0.source === 'occurrences' && JSON.stringify(q0.where) === '["all",["==",["get","class"],"Aves"],["==",["get","year"],2024]]'
    && q0.aggregate.groupBy[0][1] === 3 && q0.bbox.length === 4
    && s0.status === (lang === 'en' ? '8 cells · geohash 3 · max 800 · 10.5 MB' : '8 セル · geohash 3 · 最大 800 · 10.5 MB')
    && new Set(s0.fills).size >= 3, { q0, s0 });
  await page.waitForTimeout(1500);
  ok(`gbif proxy ${lang}: tiles draw`, (await drawnPixels('gbif-layer')) > 1500, null);
  await shot(`gbif-${lang}-proxy`);
  // Tap the cell with the most records.
  const top = cells.at(-1).geometry.coordinates[0];
  await click({ latitude: (top[0][1] + top[2][1]) / 2, longitude: (top[0][0] + top[2][0]) / 2 });
  const want = lang === 'ja' ? ['スズメ', 'ハシブトガラス'] : ['Eurasian Tree Sparrow', 'Large-billed Crow'];
  const got = await waitFor((w) => { const t = document.getElementById('gbif-bubble').innerText; return w.every((n) => t.includes(n)); }, want, 15000);
  const bb = await ev(() => { const b = document.getElementById('gbif-bubble'); return { shown: __visible(b), text: b.innerText,
    icons: [...b.querySelectorAll('img')].map((i) => i.getAttribute('src')), loaded: [...b.querySelectorAll('img')].every((i) => i.complete && i.naturalWidth > 0) }; });
  const speciesQuery = queries.find((q) => q.aggregate.groupBy[0][0] === 'get');
  ok(`gbif proxy ${lang}: tap a cell -> species`, got && bb.shown && bb.icons.join() === '/gbif-icons/sparrow.png,/gbif-icons/crow.png' && bb.loaded
    && (lang === 'en' ? /Birds · Records: \d/.test(bb.text) && /Most recorded here/.test(bb.text) : /鳥類 · 観測記録の数: \d/.test(bb.text))
    && speciesQuery?.limit === undefined && speciesQuery?.aggregate.limit === 5, { bb, speciesQuery });
  await shot(`gbif-${lang}-proxy-tap`);
  // Controls: measure (no new query, new colours), taxon / period / month (new queries).
  const before = queries.length;
  await page.click('input[name="gbif-measure"][value="species"]');
  await page.waitForTimeout(600);
  const m1 = await ev(() => ({ status: document.querySelector('[data-gbif-status]').textContent, title: document.querySelector('[data-gbif-bubble-title]').textContent }));
  ok(`gbif proxy ${lang}: measure`, queries.length === before && m1.status.includes(lang === 'en' ? 'max 24 · 10.5 MB · species counts are estimates' : '最大 24 · 10.5 MB · 種の数は推定値')
    && m1.title.includes(lang === 'en' ? 'Species' : '種の数'), m1);
  await page.click('[data-testid="gbif-taxon-Insecta"]');
  await page.waitForTimeout(900);
  ok(`gbif proxy ${lang}: taxon -> query`, JSON.stringify(queries.at(-1).where[1]) === '["==",["get","class"],"Insecta"]', queries.at(-1).where);
  await page.click('input[name="gbif-period"][value="month"]');
  const p1 = await ev(() => ({ year: document.getElementById('gbif-year').hidden, month: document.getElementById('gbif-month').hidden,
    label: document.querySelector('[data-gbif-month-value]').textContent }));
  await page.waitForTimeout(900);
  ok(`gbif proxy ${lang}: period -> month slider`, p1.year && !p1.month && p1.label === (lang === 'en' ? 'May' : '5月')
    && JSON.stringify(queries.at(-1).where) === '["all",["==",["get","class"],"Insecta"],[">=",["get","year"],2010],["==",["get","month"],5]]', { p1, w: queries.at(-1).where });
  await page.$eval('#gbif-month input', (i) => { i.value = '8'; i.dispatchEvent(new Event('input', { bubbles: true })); });
  await page.waitForTimeout(900);
  const mo = await ev(() => document.querySelector('[data-gbif-month-value]').textContent);
  ok(`gbif proxy ${lang}: month slider`, mo === (lang === 'en' ? 'August' : '8月') && JSON.stringify(queries.at(-1).where.at(-1)) === '["==",["get","month"],8]', { mo, w: queries.at(-1).where });
  await shot(`gbif-${lang}-proxy-month`);
  // A tap off the cells closes the bubble.
  await click({ latitude: 33.0, longitude: 133.0 });
  ok(`gbif proxy ${lang}: tap elsewhere closes`, !(await ev(() => __visible(document.getElementById('gbif-bubble')))), null);
  // Leaving: the sidebar back to the KML page; the cells go with the page.
  const prevGbif = await page.evaluateHandle(() => document.getElementById('gbif-layer').rasterState);
  const mapBefore = await page.evaluateHandle(() => __m());
  await nav(`/maplibre/kml-layer/${lang}`);
  ok(`gbif proxy ${lang}: -> kml, cells gone`, await waitFor(([before, prev]) => __m() === before && !__m().controller.hasRasterLayer(prev) && __onMap('kml-layer')
    && document.getElementById('gbif-loading') === null, [mapBefore, prevGbif]), null);
}

res.errors = errors;
res.fullReloads = reloads;
res.failedRequests = missing;
console.log(JSON.stringify(res, null, 2));
await browser.close();
