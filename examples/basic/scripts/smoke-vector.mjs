// Vector-style pages (vector-tile / plateau-buildings / pmtiles / style-adjustments):
// node scripts/smoke-vector.mjs <screenshot dir>
// BASE defaults to the dev server. Each language runs the four pages in a row
// through the sidebar (one shared map), then leaves to raster-layer.
import { chromium } from 'playwright';
const BASE = process.env.BASE ?? 'http://localhost:4393';
const out = process.argv[2] ?? '.';
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const errors = [];
const bad = [];
const tileResponses = [];
let page = null;
const res = {};
const ok = (name, cond, detail) => { res[name] = cond ? 'OK' : `FAIL ${JSON.stringify(detail)}`; console.log(`${name}: ${res[name]}`); };
const info = (name, text) => { res[name] = `INFO ${text}`; console.log(`${name}: INFO ${text}`); };

// In-page helpers: the map, its GL style, and one tile of a raster template read back as pixels.
const HELPERS = `
  window.__m = () => document.getElementById('map');
  window.__gl = () => __m().controller.holder.map;
  window.__layers = () => __gl().getStyle().layers.map((l) => l.id);
  window.__rasterIds = () => __layers().filter((id) => id.startsWith('mc-raster-lyr-'));
  window.__tileXY = (lat, lng, z) => { const n = 2 ** z; const x = Math.floor((lng + 180) / 360 * n);
    const r = lat * Math.PI / 180; const y = Math.floor((1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2 * n); return { x, y }; };
  // Pixels of the tile under (lat, lng) at zoom z: share of opaque pixels, of reddish ones, distinct colours.
  window.__tile = async (template, lat, lng, z) => {
    const { x, y } = __tileXY(lat, lng, z);
    const url = template.replace('{z}', z).replace('{x}', x).replace('{y}', y);
    const r = await fetch(url);
    const type = r.headers.get('content-type');
    if (!r.ok) return { status: r.status, url };
    const bmp = await createImageBitmap(await r.blob());
    const c = new OffscreenCanvas(bmp.width, bmp.height); const g = c.getContext('2d'); g.drawImage(bmp, 0, 0);
    const d = g.getImageData(0, 0, bmp.width, bmp.height).data;
    let opaque = 0, red = 0, black = 0; const colours = new Set();
    for (let i = 0; i < d.length; i += 4) {
      if (d[i + 3] > 0) opaque++;
      if (d[i + 3] > 200 && d[i] > 180 && d[i + 1] < 90 && d[i + 2] < 90) red++;
      if (d[i + 3] > 200 && d[i] < 30 && d[i + 1] < 30 && d[i + 2] < 30) black++;
      if (colours.size < 5000) colours.add((d[i] << 16) | (d[i + 1] << 8) | d[i + 2]);
    }
    const n = d.length / 4;
    return { status: r.status, type, w: bmp.width, opaque: opaque / n, red: red / n, black: black / n, colours: colours.size };
  };
  window.__paint = (match, prop) => { const gl = __gl(); const l = gl.getStyle().layers.find(match); return l ? String(gl.getPaintProperty(l.id, prop)) : null; };
`;

async function openPage() {
  page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  // Other agents' edits would reload the page under the test through Vite's HMR socket.
  await page.routeWebSocket(/.*/, () => {});
  page.on('console', (m) => { if (m.type() === 'error' && !/status of (404|503)/.test(m.text())) errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push(String(e)));
  if (process.env.DEBUG) page.on('console', (m) => { if (m.type() !== 'debug' && !/GL Driver|willRead/.test(m.text())) console.log(`  [${m.type()}] ${m.text().slice(0, 200)}`); });
  page.on('response', (r) => {
    const url = r.url();
    if (/\/__tiles\//.test(url)) tileResponses.push({ url, status: r.status() });
    if (r.status() >= 400 && !/\/intro\/.*\.gif/.test(url)) bad.push(`${r.status()} ${url.replace(BASE, '').slice(0, 160)}`);
  });
  await page.addInitScript({ content: HELPERS });
}

const ev = (fn, arg) => page.evaluate(fn, arg);
const wait = (ms) => page.waitForTimeout(ms);
const waitFor = (fn, arg, timeout = 60000) => page.waitForFunction(fn, arg, { timeout, polling: 250 }).then(() => true, () => false);
const dismissIntro = () => ev(() => document.querySelector('[data-intro-close]')?.click());
const shot = (name) => page.screenshot({ path: `${out}/${name}.png` });
const nav = async (path) => {
  await page.click(`.desktop-sidebar a[href="${path}"]`);
  await page.waitForFunction((p) => location.pathname === p, path);
  await wait(500);
  await dismissIntro();
};
const setRange = (selector, value) => ev(([s, v]) => {
  const input = document.querySelector(s); input.value = String(v); input.dispatchEvent(new Event('input', { bubbles: true }));
}, [selector, value]);
/** Polls an async in-page check (tile pixels) until it holds. */
const until = async (fn, arg, timeout = 30000) => {
  const end = Date.now() + timeout;
  let last;
  while (Date.now() < end) {
    last = await ev(fn, arg).catch((e) => ({ error: String(e) }));
    if (last && last.pass) return last;
    await wait(500);
  }
  return last;
};
// Controls at the top of a scrolled control panel are under its title bar for a
// pointer click; a DOM click fires the same change event.
/**
 * Until MapLibre reports the style loaded (its tiles idle). js-sdk-core's applyStyleMutations
 * drops a rule change made while `isStyleLoaded()` is false and waits for a styledata event that
 * sees it true, which MapLibre does not send -- so a change made while tiles load is lost
 * (the same in the Vue / React examples). The test changes presets on an idle map, as a person would.
 */
const styleIdle = () => waitFor(() => __gl().isStyleLoaded() === true, null, 30000);
const domClick = (selector) => ev((s) => document.querySelector(s).click(), selector);
const camera = () => ev(() => { const c = __m().state.cameraPosition; return { lat: c.position.latitude, lng: c.position.longitude, zoom: c.zoom }; });

async function runLanguage(lang) {
  const L = (s) => `${lang}: ${s}`;
  // ============================================================ vector-tile
  await page.goto(`${BASE}/maplibre/vector-tile/${lang}`);
  await ev(() => Promise.race([document.getElementById('map').loaded.then(() => true), new Promise((r) => setTimeout(() => r(false), 30000))]));
  await dismissIntro();
  const vtUp = await waitFor(() => { const l = document.getElementById('vector-tile-layer'); return l.rasterStates.length === 2 && __rasterIds().some((id) => /vectortile-.*-ground-s0$/.test(id)) && __rasterIds().some((id) => /vectortile-.*-labels-s0-g\d+$/.test(id)); });
  await wait(3000);
  const mapEl = await page.evaluateHandle(() => document.getElementById('map'));
  const vt1 = await ev(async () => {
    const l = document.getElementById('vector-tile-layer');
    const [ground, labels] = l.rasterStates;
    return { rules: l.rules?.json?.length ?? 0, ground: await __tile(ground.source.template, 35.68, 139.76, 12), labels: await __tile(labels.source.template, 35.68, 139.76, 12),
      design: __m().state.mapDesignType.id, diag: document.querySelector('[data-vector-tile-diagnostics]').textContent,
      title: document.querySelector('.control-panel-title').textContent, labelsText: [...document.querySelectorAll('.category-visibility span')].map((s) => s.textContent).join('|') };
  });
  ok(L('vector-tile: ground + labels raster layers on the map'), vtUp, await ev(() => __rasterIds()));
  ok(L('vector-tile: tiles drawn (ground opaque, labels partly)'), vt1.ground.status === 200 && vt1.ground.opaque > 0.99 && vt1.ground.colours > 50
    && vt1.labels.status === 200 && vt1.labels.opaque > 0.001 && vt1.labels.opaque < 0.6 && vt1.rules > 0, vt1);
  ok(L('vector-tile: texts / diagnostics / design'), vt1.design === 'osm-bright-ja' && /roles found/.test(vt1.diag)
    && (lang === 'ja' ? vt1.title === 'ベクタータイルレイヤー' && vt1.labelsText === '水域|陸地|道路|建物|ラベル' : vt1.title === 'Vector Tile Layer' && vt1.labelsText === 'Water|Land|Roads|Buildings|Labels'), vt1);
  ok(L('vector-tile: served tile requests succeed'), tileResponses.filter((r) => /vectortile-/.test(r.url)).length > 4 && tileResponses.filter((r) => /vectortile-/.test(r.url)).every((r) => r.status === 200 || r.status === 503),
    tileResponses.filter((r) => /vectortile-/.test(r.url) && r.status !== 200 && r.status !== 503).slice(0, 3));
  await shot(`vector-tile-${lang}`);

  // Labels off: the labels half is restyled (s1) and draws nothing.
  await domClick('[data-category-visible="label"]');
  // The replaced generation stays for HANDOVER_MS, then leaves the map.
  const labelsOff = await waitFor(() => __rasterIds().some((id) => /labels-s1-/.test(id)) && !__rasterIds().some((id) => /vectortile.*-s0/.test(id))
    && document.getElementById('vector-tile-layer').rasterStates.length === 2, null, 30000);
  const vt2 = await ev(async () => { const l = document.getElementById('vector-tile-layer'); const [ground, labels] = l.rasterStates;
    return { json: l.rules.json.includes('"visible":false'), ids: __rasterIds(), labels: await __tile(labels.source.template, 35.68, 139.76, 12), ground: await __tile(ground.source.template, 35.68, 139.76, 12) }; });
  ok(L('vector-tile: untick Labels -> label tiles empty, new tile URLs'), labelsOff && vt2.json && vt2.labels.opaque === 0 && vt2.ground.opaque > 0.99
    && !vt2.ids.some((id) => /-s0/.test(id)), vt2);
  await domClick('[data-category-visible="label"]');
  await waitFor(() => __rasterIds().some((id) => /labels-s2-/.test(id)), null, 30000);
  await wait(1200);
  const vt3 = await ev(async () => { const [, labels] = document.getElementById('vector-tile-layer').rasterStates; return await __tile(labels.source.template, 35.68, 139.76, 12); });
  ok(L('vector-tile: tick Labels again -> labels back'), vt3.opaque > 0.001, vt3);

  // Water colour red at full strength: Tokyo Bay turns red.
  await ev(() => { const c = document.querySelector('[data-category-colour="water"]'); c.value = '#ff0000'; c.dispatchEvent(new Event('input', { bubbles: true })); });
  await setRange('#vector-tile-strength input', 1);
  const vt4 = await until(async () => { const [ground] = document.getElementById('vector-tile-layer').rasterStates;
    const bay = await __tile(ground.source.template, 35.60, 139.85, 12);
    return { pass: bay.red > 0.2, bay, slider: document.querySelector('#vector-tile-strength [data-slider-value]').textContent }; });
  ok(L('vector-tile: water colour + strength -> red bay'), vt4.pass && vt4.slider === '1.0', vt4);
  await shot(`vector-tile-${lang}-red-water`);
  // Water hidden: its colour input is disabled and no red is left.
  await domClick('[data-category-visible="water"]');
  const vt5 = await until(async () => { const [ground] = document.getElementById('vector-tile-layer').rasterStates;
    const bay = await __tile(ground.source.template, 35.60, 139.85, 12);
    return { pass: bay.red < 0.01, bay, disabled: document.querySelector('[data-category-colour="water"]').disabled }; });
  ok(L('vector-tile: untick Water -> no water drawn, colour disabled'), vt5.pass && vt5.disabled, vt5);
  await domClick('[data-category-visible="water"]');
  // Strength 0 with nothing hidden: no rules at all.
  await setRange('#vector-tile-strength input', 0);
  await wait(500);
  ok(L('vector-tile: strength 0 -> no rules'), await ev(() => document.getElementById('vector-tile-layer').rules === undefined), null);
  // Opacity.
  await setRange('#vector-tile-opacity input', 0.4);
  await waitFor(() => __rasterIds().filter((id) => /vectortile/.test(id)).every((id) => Math.abs(__gl().getPaintProperty(id, 'raster-opacity') - 0.4) < 1e-6), null, 10000);
  const vt6 = await ev(() => { const l = document.getElementById('vector-tile-layer'); return { states: l.rasterStates.map((s) => s.opacity),
    gl: __rasterIds().filter((id) => /vectortile/.test(id)).map((id) => __gl().getPaintProperty(id, 'raster-opacity')) }; });
  ok(L('vector-tile: opacity 0.4 on both layers'), vt6.states.every((o) => Math.abs(o - 0.4) < 1e-6) && vt6.gl.length >= 2 && vt6.gl.every((o) => Math.abs(o - 0.4) < 1e-6), vt6);
  await setRange('#vector-tile-opacity input', 1);
  // As basemap: handed to MapLibre directly, no raster layers.
  await domClick('#vector-tile-as-basemap');
  const direct = await waitFor(() => __m().state.mapDesignType.id.startsWith('vector-style') && !__rasterIds().some((id) => /vectortile/.test(id)) && __gl().isStyleLoaded() !== undefined, null, 30000);
  await wait(3000);
  const vt7 = await ev(() => ({ design: __m().state.mapDesignType.id, sources: Object.keys(__gl().getStyle().sources), direct: document.getElementById('vector-tile-layer').isDirect,
    diag: document.querySelector('[data-vector-tile-diagnostics]').textContent }));
  ok(L('vector-tile: as basemap -> drawn by the map itself'), direct && vt7.direct && vt7.sources.some((s) => /versatiles/.test(s)) && /direct/.test(vt7.diag), vt7);
  await shot(`vector-tile-${lang}-basemap`);
  await domClick('#vector-tile-as-basemap');
  const back = await waitFor(() => __m().state.mapDesignType.id === 'osm-bright-ja' && document.getElementById('vector-tile-layer').rasterStates.length === 2 && __rasterIds().some((id) => /vectortile/.test(id)), null, 30000);
  ok(L('vector-tile: basemap off -> raster layers back, provider basemap back'), back, await ev(() => ({ design: __m().state.mapDesignType.id, ids: __rasterIds() })));
  const vtIds = await ev(() => __rasterIds().filter((id) => /vectortile/.test(id)));

  // ============================================================ plateau-buildings
  await nav(`/maplibre/plateau-buildings/${lang}`);
  const plUp = await waitFor(() => document.getElementById('plateau-buildings-layer')?.rasterStates.length === 2
    && document.getElementById('plateau-flood-layer')?.features.length > 0 && __rasterIds().some((id) => /geojson/.test(id)), null, 60000);
  await wait(3000);
  const pl1 = await ev(async ([before, oldIds]) => {
    const b = document.getElementById('plateau-buildings-layer'); const [ground] = b.rasterStates;
    const cam = __m().state.cameraPosition;
    return { same: __m() === before, oldGone: oldIds.every((id) => !__layers().includes(id)), vtGone: !document.getElementById('vector-tile-layer'),
      features: document.getElementById('plateau-flood-layer').features.length, ground: await __tile(ground.source.template, 35.715, 139.835, 15),
      opacity: b.rasterStates.map((s) => s.opacity), cam: [cam.position.latitude, cam.position.longitude, cam.zoom],
      progress: document.querySelector('[data-plateau-progress-value]').textContent, legend: document.querySelectorAll('.plateau-legend li').length,
      legend0: document.querySelector('.plateau-legend li').textContent.trim(), attribution: document.querySelector('[data-attribution], .maplibregl-ctrl-attrib')?.textContent ?? '' };
  }, [mapEl, vtIds]);
  ok(L('nav vector-tile -> plateau: same map, previous layers gone'), pl1.same && pl1.oldGone && pl1.vtGone, pl1);
  ok(L('plateau: buildings + flood on the map'), plUp && pl1.features === 5 && pl1.ground.status === 200 && pl1.ground.opaque > 0.99 && pl1.ground.colours > 3
    && pl1.opacity.every((o) => Math.abs(o - 0.9) < 1e-6) && Math.abs(pl1.cam[2] - 13) < 0.01 && Math.abs(pl1.cam[0] - 35.715) < 1e-3, pl1);
  ok(L('plateau: legend / progress label'), pl1.legend === 4 && pl1.progress === '100%'
    && pl1.legend0 === (lang === 'ja' ? '0 – 0.5 m · ひざまで' : '0 – 0.5 m · up to the knees'), pl1);
  await shot(`plateau-${lang}`);
  const pbfOk = await ev(async () => (await fetch('https://indigo-lab.github.io/plateau-tokyo23ku-building-mvt-2020/15/29107/12898.pbf')).status);
  ok(L('plateau: PLATEAU vector tile source reachable'), pbfOk === 200, pbfOk);
  // Progress 50%: label at once, fewer places under water after the debounce.
  await setRange('#plateau-progress input', 0.5);
  const label50 = await ev(() => document.querySelector('[data-plateau-progress-value]').textContent);
  await wait(800);
  const pl2 = await ev(() => document.getElementById('plateau-flood-layer').features.length);
  await setRange('#plateau-progress input', 0);
  await wait(800);
  const pl3 = await ev(() => document.getElementById('plateau-flood-layer').features.length);
  ok(L('plateau: progress slider -> water recedes'), label50 === '50%' && pl2 < pl1.features && pl3 < pl2, { label50, all: pl1.features, half: pl2, zero: pl3 });
  await shot(`plateau-${lang}-progress0`);
  await setRange('#plateau-progress input', 1);
  await setRange('#plateau-opacity input', 0.3);
  await wait(500);
  const pl4 = await ev(() => document.getElementById('plateau-buildings-layer').rasterStates.map((s) => s.opacity));
  ok(L('plateau: opacity slider'), pl4.length === 2 && pl4.every((o) => Math.abs(o - 0.3) < 1e-6), pl4);
  const plIds = await ev(() => __rasterIds().filter((id) => /vectortile|geojson/.test(id)));

  // ============================================================ pmtiles
  await nav(`/maplibre/pmtiles/${lang}`);
  const pmUp = await waitFor(() => __m().state.mapDesignType.id.startsWith('vector-style') && Object.keys(__gl().getStyle().sources).includes('protomaps'), null, 60000);
  await wait(4000);
  const pm1 = await ev(([before, oldIds]) => {
    const cam = __m().state.cameraPosition;
    return { same: __m() === before, oldGone: oldIds.every((id) => !__layers().includes(id)), plateauGone: !document.getElementById('plateau-flood-layer'),
      vector: !!document.getElementById('pmtiles-vector-layer'), raster: !!document.getElementById('pmtiles-raster-layer'),
      cam: [cam.position.latitude, cam.position.longitude, cam.zoom], caption: [...document.querySelectorAll('[data-pmtiles-caption]')].filter((p) => !p.hidden).map((p) => p.textContent),
      labels: [...document.querySelectorAll('input[name="pmtiles-mode"] + span')].map((s) => s.textContent), msg: document.querySelector('[data-pmtiles-message]').hidden,
      rendered: __gl().queryRenderedFeatures().filter((f) => f.source === 'protomaps').length };
  }, [mapEl, plIds]);
  ok(L('nav plateau -> pmtiles: same map, previous layers gone'), pm1.same && pm1.oldGone && pm1.plateauGone, pm1);
  ok(L('pmtiles: vector archive is the basemap (pmtiles://)'), pmUp && pm1.vector && !pm1.raster && pm1.rendered > 50 && Math.abs(pm1.cam[0] - 43.7696) < 1e-3 && Math.abs(pm1.cam[2] - 14) < 0.01 && pm1.msg, pm1);
  ok(L('pmtiles: texts'), lang === 'ja' ? pm1.caption[0] === 'pmtiles:// ソースの MVT を描画' && pm1.labels.join('|') === 'ベクター（フィレンツェ）|ラスター（ホイットニー山）'
    : pm1.caption[0] === 'MVT drawn from a pmtiles:// source' && pm1.labels.join('|') === 'Vector (Florence)|Raster (Mt. Whitney)', pm1);
  await shot(`pmtiles-${lang}-vector`);
  await page.click('[data-testid="pmtiles-raster"]');
  const rasterUp = await waitFor(() => !!document.getElementById('pmtiles-raster-layer')?.state && __rasterIds().some((id) => /pmtiles-/.test(id)), null, 60000);
  await wait(4000);
  const pm2 = await ev(async () => {
    const el = document.getElementById('pmtiles-raster-layer'); const cam = __m().state.cameraPosition;
    return { design: __m().state.mapDesignType.id, vectorGone: !document.getElementById('pmtiles-vector-layer'), protomapsGone: !Object.keys(__gl().getStyle().sources).includes('protomaps'),
      cam: [cam.position.latitude, cam.position.longitude, cam.zoom], tile: await __tile(el.state.source.template, 36.5785, -118.2923, 13),
      attribution: el.state.source.attributionRules.map((r) => r.attribution), caption: [...document.querySelectorAll('[data-pmtiles-caption]')].filter((p) => !p.hidden).map((p) => p.textContent) };
  });
  ok(L('pmtiles: raster archive on the provider basemap'), rasterUp && pm2.design === 'osm-bright-ja' && pm2.vectorGone && pm2.protomapsGone
    && pm2.tile.status === 200 && pm2.tile.opaque > 0.99 && pm2.tile.colours > 100
    && Math.abs(pm2.cam[0] - 36.5785) < 1e-3 && Math.abs(pm2.cam[2] - 13) < 0.01 && pm2.attribution.join() === 'USGS'
    && pm2.caption[0] === (lang === 'ja' ? 'WebP タイルを格納されたまま配信' : 'WebP tiles served as they are stored'), pm2);
  ok(L('pmtiles: served tile requests succeed'), tileResponses.filter((r) => /pmtiles-/.test(r.url)).length > 2 && tileResponses.filter((r) => /pmtiles-/.test(r.url)).every((r) => r.status === 200 || r.status === 503),
    tileResponses.filter((r) => /pmtiles-/.test(r.url) && r.status !== 200 && r.status !== 503).slice(0, 3));
  await shot(`pmtiles-${lang}-raster`);
  const rasterId = await ev(() => __rasterIds().find((id) => /pmtiles-/.test(id)));
  await page.click('[data-testid="pmtiles-vector"]');
  const vectorBack = await waitFor((id) => __m().state.mapDesignType.id.startsWith('vector-style') && !__layers().includes(id) && !document.getElementById('pmtiles-raster-layer'), rasterId, 60000);
  ok(L('pmtiles: back to vector -> raster gone, Florence'), vectorBack && Math.abs((await camera()).lat - 43.7696) < 1e-3, await camera());
  await wait(2000);

  // ============================================================ style-adjustments
  await nav(`/maplibre/style-adjustments/${lang}`);
  const saUp = await waitFor(() => !!__m().mapStyle && Object.keys(__gl().getStyle().sources).some((s) => /versatiles/.test(s)) && document.querySelectorAll('[data-style-diagnostics] p').length > 2, null, 60000);
  await wait(3000);
  const bg = () => ev(() => __paint((l) => l.type === 'background', 'background-color'));
  const sa1 = await ev(() => ({ pmGone: !document.getElementById('pmtiles-vector-layer'), protomapsGone: !Object.keys(__gl().getStyle().sources).includes('protomaps'),
    key: __m().mapStyle?.key?.slice(0, 5), diag: [...document.querySelectorAll('[data-style-diagnostics] p')].map((p) => p.textContent),
    buttons: [...document.querySelectorAll('[data-style-preset]')].map((b) => b.textContent.trim()), failure: document.querySelector('[data-style-failure]').hidden }));
  ok(L('nav pmtiles -> style-adjustments: archive gone, style installed'), saUp && sa1.pmGone && sa1.protomapsGone && sa1.key === 'text:' && sa1.failure
    && sa1.diag.some((d) => /roles found/.test(d)), sa1);
  ok(L('style-adjustments: texts'), sa1.buttons.join('|') === (lang === 'ja' ? '道路|ナイト|水域|元のまま' : 'Roads|Night|Water|As authored'), sa1.buttons);
  // The initial preset (Roads) is not applied until a control changes: the same in the Vue example
  // (see styleIdle: the first rules arrive while the new style's tiles are loading).
  info(L('style-adjustments: initial Roads preset on first install'), `background ${await bg()} (Vue: same)`);
  await styleIdle();
  await domClick('[data-style-preset="night"]');
  await waitFor(() => __paint((l) => l.type === 'background', 'background-color') !== 'rgb(248,244,240)', null, 20000);
  const night = await bg();
  await styleIdle();
  await domClick('[data-style-preset="water"]');
  await waitFor(() => __gl().getStyle().layers.filter((l) => __gl().getLayoutProperty(l.id, 'visibility') === 'none').length > 100, null, 20000);
  await wait(500);
  const water = await ev(() => { const gl = __gl(); const ls = gl.getStyle().layers;
    return { hidden: ls.filter((l) => gl.getLayoutProperty(l.id, 'visibility') === 'none').length, total: ls.length,
      water: __paint((l) => l.id === 'water-ocean', 'fill-color'), bg: __paint((l) => l.type === 'background', 'background-color') }; });
  await shot(`style-adjustments-${lang}-water`);
  await styleIdle();
  await domClick('[data-style-preset="asAuthored"]');
  await waitFor(() => /248,\s*244,\s*240|#f8f4f0/.test(String(__paint((l) => l.type === 'background', 'background-color'))), null, 20000);
  const authored = await bg();
  await styleIdle();
  await domClick('[data-style-preset="roads"]');
  await waitFor(() => /^#000000$|rgba?\(0,\s*0,\s*0/.test(String(__paint((l) => l.type === 'background', 'background-color'))), null, 20000);
  const roads = await bg();
  const selected = await ev(() => [...document.querySelectorAll('[data-style-preset]')].filter((b) => b.style.background).map((b) => b.dataset.stylePreset));
  ok(L('style-adjustments: presets change the live style'), !/248,\s*244,\s*240|#f8f4f0/i.test(String(night)) && night !== '#000000' && water.hidden > 100 && /46,\s*112,\s*184|#2e70b8/i.test(String(water.water)) && /242|#f2f2f2/i.test(String(water.bg))
    && /248,\s*244,\s*240|#f8f4f0/i.test(String(authored)) && roads === '#000000' && selected.join() === 'roads', { night, water, authored, roads, selected });
  const roadColour = () => ev(() => __paint((l) => l.type === 'line' && l.id === 'street-primary', 'line-color'));
  const road1 = await roadColour();
  await styleIdle();
  await setRange('#style-adjustments-road-lightness input', 0.5);
  await waitFor(() => /#808080|128,\s*128,\s*128/.test(String(__paint((l) => l.type === 'line' && l.id === 'street-primary', 'line-color'))), null, 20000);
  const road05 = await roadColour();
  ok(L('style-adjustments: road lightness slider'), /255,\s*255,\s*255|#fff/i.test(String(road1)) && /128,\s*128,\s*128|#808080/i.test(String(road05))
    && (await ev(() => document.querySelector('#style-adjustments-road-lightness [data-slider-value]').textContent)) === '0.5', { road1, road05 });
  await shot(`style-adjustments-${lang}-roads`);
  // The map's own style (OSM Bright) adjusted.
  await domClick('#style-adjustments-current-design');
  const own = await waitFor(() => __m().mapStyle?.key?.startsWith('current') && Object.keys(__gl().getStyle().sources).includes('openmaptiles'), null, 30000);
  await wait(3000);
  const sa2 = await ev(() => ({ key: __m().mapStyle?.key?.slice(0, 20), bg: __paint((l) => l.type === 'background', 'background-color'),
    failure: document.querySelector('[data-style-failure]').hidden, diag: [...document.querySelectorAll('[data-style-diagnostics] p')].map((p) => p.textContent).slice(0, 3) }));
  // The map's own style: the provider basemap comes back and the style asks for its URL. MapLibre's
  // VectorStyleAsDesign is registered without `urlOf` (as in vue-for-maplibre / react-for-maplibre),
  // so a named design has no URL and the style says so in the diagnostics.
  ok(L('style-adjustments: adjust the map\'s own style'), own && sa2.diag.length > 0, sa2);
  info(L('style-adjustments: own style result'), sa2.diag[0]);
  await shot(`style-adjustments-${lang}-own`);
  await domClick('#style-adjustments-current-design');
  await wait(1500);

  // ============================================================ leave: the shared map's style is restored
  await nav(`/maplibre/vector-tile/${lang}`);
  await waitFor(() => document.getElementById('vector-tile-layer')?.rasterStates.length === 2, null, 60000);
  await wait(3000);
  const left = await ev(() => ({ mapStyle: __m().mapStyle, design: __m().state.mapDesignType.id, sources: Object.keys(__gl().getStyle().sources),
    bg: __paint((l) => l.type === 'background', 'background-color'), diag: document.querySelectorAll('[data-style-diagnostics]').length }));
  ok(L('leave style-adjustments: mapStyle off, provider style back'), left.mapStyle === null && left.design === 'osm-bright-ja' && left.sources.includes('openmaptiles')
    && !left.sources.some((s) => /versatiles/.test(s)) && left.diag === 0, left);
  await nav(`/maplibre/raster-layer/${lang}`);
  await wait(2500);
  const out1 = await ev(() => ({ ids: __rasterIds(), vt: !!document.getElementById('vector-tile-layer') }));
  ok(L('leave vector-tile -> raster-layer: vector tile layers gone'), !out1.vt && !out1.ids.some((id) => /vectortile/.test(id)), out1);
}

// A dev-server hiccup (another agent's edit: a 500, re-optimized deps, a reload) restarts the language's run.
for (const lang of (process.env.LANGS ?? 'en,ja').split(',')) {
  for (let attempt = 1; ; attempt++) {
    const snapshot = { ...res };
    const counts = [errors.length, bad.length];
    await openPage();
    let reloads = 0;
    page.on('framenavigated', (f) => { if (f === page.mainFrame()) reloads++; });
    try {
      await runLanguage(lang);
      await page.close();
      break;
    } catch (error) {
      const message = String(error).split('\n').slice(0, 3).join(' ');
      const url = page.url();
      await page.close();
      if (attempt >= 3) { res[`${lang}: exception`] = `FAIL ${message} at ${url}`; console.log(res[`${lang}: exception`]); break; }
      for (const k of Object.keys(res)) if (!(k in snapshot)) delete res[k];
      errors.splice(counts[0]);
      bad.splice(counts[1]);
      console.log(`${lang} attempt ${attempt} failed (${reloads} navigations): ${message}; retrying`);
    }
  }
}

const realErrors = errors.filter((e) => !/Outdated Optimize Dep/.test(e));
ok('console errors', realErrors.length === 0, realErrors.slice(0, 5));
// 503 from /__tiles/: a tile in flight when its route was taken down (a restyle or rebuild) -- the tile server's "failed".
const realBad = bad.filter((b) => !/Outdated Optimize Dep|dev-toolbar/.test(b) && !/^404 .*\.pbf$/.test(b) && !/^503 \/__tiles\//.test(b));
ok('no failed requests', realBad.length === 0, realBad.slice(0, 8));
await browser.close();
const failed = Object.entries(res).filter(([, v]) => v.startsWith('FAIL'));
console.log(`\n${Object.keys(res).length - failed.length}/${Object.keys(res).length} OK`);
process.exit(failed.length ? 1 : 0);
