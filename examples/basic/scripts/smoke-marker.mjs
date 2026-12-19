// Marker group pages: node scripts/smoke-marker.mjs <screenshot dir>  (BASE defaults to the dev server)
// marker-label-position, marker-animation, post-office, street-tree in en and ja,
// navigating between them with the sidebar (ClientRouter).
import { chromium } from 'playwright';
const BASE = process.env.BASE ?? 'http://localhost:4393';
const out = process.argv[2] ?? '.';
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
const errors = [];
const bad = [];
page.on('console', (m) => { if (m.type() === 'error' && !m.text().startsWith('Failed to load resource')) errors.push(m.text()); });
page.on('pageerror', (e) => errors.push(String(e)));
page.on('response', (r) => { if (r.status() >= 400 && !/\/intro\/.*\.gif/.test(r.url())) bad.push(`${r.status()} ${r.url()}`); });
const res = {};
const viteLog = [];
page.on('console', (m) => { if (/vite/.test(m.text())) viteLog.push(m.text().slice(0, 200)); });
let loads = 0;
page.on('load', () => { loads++; });
const ok = (name, cond, detail) => { res[name] = cond ? 'OK' : `FAIL ${JSON.stringify(detail)}`; };
const dismissIntro = () => page.evaluate(() => document.querySelector('[data-intro-close]')?.click());
const ev = (fn, arg) => page.evaluate(fn, arg);
const settle = async (ms = 1500) => { await page.waitForTimeout(ms); await dismissIntro(); await page.waitForTimeout(200); };

/** Screen point (page coords) of a geo point on a map element. */
const screenPoint = (mapId, position) => ev(async ([id, p]) => {
  const m = document.getElementById(id);
  for (let i = 0; i < 100 && !m.controller; i++) await new Promise((r) => setTimeout(r, 100));
  const o = await m.controller.holder.toScreenOffset(p);
  const r = m.getBoundingClientRect();
  return o ? { x: r.left + o.x, y: r.top + o.y } : null;
}, [mapId, position]);

/** goto + wait for the shared map; retried across a dev-server reload (vite re-optimizing deps). */
const gotoReady = async (url) => {
  await page.goto(url);
  for (let i = 0; i < 5; i++) {
    try { await page.waitForLoadState('load'); await ev(() => document.getElementById('map').loaded); await page.waitForTimeout(1500); await ev(() => document.getElementById('map').loaded); return; }
    catch { await page.waitForTimeout(2000); }
  }
  throw new Error(`map never loaded: ${url}`);
};

const navigate = async (lang, pageId) => {
  await page.click(`.desktop-sidebar a[href="/maplibre/${pageId}/${lang}"]`);
  await page.waitForFunction((p) => location.pathname === p, `/maplibre/${pageId}/${lang}`);
};

const waitCamera = (mapId) => ev((id) => new Promise((resolve) => {
  const m = document.getElementById(id);
  const prev = m.onCameraMoveEnd;
  m.onCameraMoveEnd = (c) => { m.onCameraMoveEnd = prev; prev?.(c); resolve(c.zoom); };
  setTimeout(() => resolve(null), 4000);
}), mapId);

// A dev-server reload (other files changing) restarts the language's run; results of a clean run stand.
const runLanguage = async (lang) => {
  const L = (s) => `${lang}: ${s}`;

  // ---------------------------------------------------------------- label position
  await gotoReady(`${BASE}/maplibre/marker-label-position/${lang}`);
  await settle(2000);
  const mapHandle = await page.evaluateHandle(() => document.getElementById('map'));
  const lp = await ev(() => {
    const m = document.getElementById('map');
    const states = [...document.getElementById('label-position-markers').states];
    return { n: states.length, all: states.every((s) => m.controller.hasMarker(s)),
      labels: states.map((s) => s.icon.label).join(','), zoom: m.state.cameraPosition.zoom,
      lat: m.state.cameraPosition.position.latitude, lang: document.documentElement.lang };
  });
  ok(L('label: 9 markers on map'), lp.n === 9 && lp.all && lp.labels.split(',').filter((l) => l === '信').length === 1, lp);
  ok(L('label: camera'), Math.abs(lp.zoom - 15) < 0.1 && Math.abs(lp.lat - 36.2526) < 0.01 && lp.lang === lang, lp);
  const cc = await ev(() => [...document.getElementById('label-position-markers').states].find((s) => s.id === 'center center').position);
  const ccPt = await screenPoint('map', cc);
  await page.mouse.click(ccPt.x, ccPt.y - 20);
  await page.waitForTimeout(600);
  const lb = await ev(() => {
    const b = document.getElementById('label-position-bubble');
    return { vis: getComputedStyle(b).visibility, text: b.textContent.trim() };
  });
  ok(L('label: click opens bubble'), lb.vis === 'visible' && lb.text === 'labelPosition: "center center"', lb);
  await page.screenshot({ path: `${out}/label-position-${lang}.png` });
  await page.mouse.click(300, 250);
  await page.waitForTimeout(500);
  ok(L('label: map click closes'), await ev(() => getComputedStyle(document.getElementById('label-position-bubble')).visibility === 'hidden'), null);

  // ---------------------------------------------------------------- animation
  const prevLabelStates = await page.evaluateHandle(() => [...document.getElementById('label-position-markers').states]);
  await navigate(lang, 'marker-animation');
  await settle(2500);
  const an = await ev(([before, prev]) => {
    const m = document.getElementById('map');
    const states = [...document.getElementById('animation-markers').states];
    return { same: before === m, n: states.length, all: states.every((s) => m.controller.hasMarker(s)),
      prevGone: prev.every((s) => !m.controller.hasMarker(s)), clickReset: m.onMapClick === null,
      bubbleGone: !document.getElementById('label-position-bubble'),
      zoom: m.state.cameraPosition.zoom,
      note: document.querySelector('.control-panel-note').textContent.trim(),
      title: document.querySelector('.control-panel-title').textContent.trim() };
  }, [mapHandle, prevLabelStates]);
  ok(L('nav label->animation: map persisted, previous overlays + callbacks gone'), an.same && an.prevGone && an.clickReset && an.bubbleGone, an);
  ok(L('animation: 2 markers, camera, texts'), an.n === 2 && an.all && Math.abs(an.zoom - 9) < 0.1
    && (lang === 'ja' ? an.title === 'マーカーアニメーション' && an.note.includes('タップ') : an.title === 'Marker Animation' && an.note.startsWith('Tap')), an);
  for (const id of ['s1', 's2']) {
    const pos = await ev((i) => [...document.getElementById('animation-markers').states].find((s) => s.id === i).position, id);
    const pt = await screenPoint('map', pos);
    await page.mouse.click(pt.x, pt.y - 15);
    await page.waitForTimeout(150);
    const mid = await ev(() => document.querySelectorAll('#map [data-mc-animations] img').length);
    if (id === 's1') await page.screenshot({ path: `${out}/animation-${lang}-bounce.png` });
    await page.waitForTimeout(2500);
    const after = await ev(() => document.querySelectorAll('#map [data-mc-animations] img').length);
    ok(L(`animation: ${id} click runs animation`), mid === 1 && after === 0, { mid, after });
  }
  await page.screenshot({ path: `${out}/animation-${lang}.png` });

  // ---------------------------------------------------------------- post office
  const prevAnimStates = await page.evaluateHandle(() => [...document.getElementById('animation-markers').states]);
  await navigate(lang, 'post-office');
  await page.waitForFunction(() => [...(document.getElementById('post-office-markers')?.states ?? [])].length > 0, null, { timeout: 20000 });
  await ev(() => document.getElementById('post-office-map').loaded);
  await settle(3000);
  const po = await ev(([before, prev]) => {
    const m = document.getElementById('map');
    const pm = document.getElementById('post-office-map');
    const states = [...document.getElementById('post-office-markers').states];
    return { same: before === m, prevGone: prev.every((s) => !m.controller.hasMarker(s)),
      n: states.length, onPostMap: pm.controller.hasMarker(states[0]) && pm.controller.hasMarker(states[states.length - 1]),
      notOnShared: !m.controller.hasMarker(states[0]),
      scale: typeof pm.params.markerTilingOptions?.iconScaleCallback === 'function'
        ? [11, 8, 3].map((z) => pm.params.markerTilingOptions.iconScaleCallback(states[0], z)) : null,
      zoom: pm.state.cameraPosition.zoom, lat: pm.state.cameraPosition.position.latitude,
      readyNote: !document.querySelector('[data-post-office-ready-note]').hidden,
      note: document.querySelector('[data-post-office-ready-note]').textContent,
      title: document.querySelector('.control-panel-title').textContent.trim(),
      loadingHidden: document.getElementById('post-office-loading').hidden };
  }, [mapHandle, prevAnimStates]);
  ok(L('nav animation->post-office: map persisted, previous overlays gone'), po.same && po.prevGone, po);
  ok(L('post-office: 24526 markers on its own map'), po.n === 24526 && po.onPostMap && po.notOnShared && po.loadingHidden, po);
  ok(L('post-office: markerTilingOptions'), JSON.stringify(po.scale) === '[0.8,0.5,0.2]', po.scale);
  ok(L('post-office: camera + texts'), Math.abs(po.zoom - 10) < 0.1 && Math.abs(po.lat - 35.68) < 0.01 && po.readyNote
    && (lang === 'ja' ? po.title === '郵便局（24,526件）' && po.note.startsWith('マーカー') : po.title === 'Post Offices (24,526 markers)' && po.note.startsWith('Click')), po);
  await page.screenshot({ path: `${out}/post-office-${lang}.png` });
  // Zoom to one office, click it.
  const office = await ev(() => {
    const states = [...document.getElementById('post-office-markers').states];
    return { position: states[100].position, extra: states[100].extra };
  });
  await ev((p) => document.getElementById('post-office-map').state.moveCameraTo(document.getElementById('post-office-map').state.cameraPosition.copy({ position: p, zoom: 16, bearing: 0, tilt: 0 }), 0), office.position);
  await page.waitForTimeout(2500);
  const opt = await screenPoint('post-office-map', office.position);
  await page.mouse.click(opt.x, opt.y - 12);
  await page.waitForTimeout(700);
  const pb = await ev(() => {
    const b = document.getElementById('post-office-bubble');
    return { vis: getComputedStyle(b).visibility, name: b.querySelector('[data-post-office-name]').textContent,
      address: b.querySelector('[data-post-office-address]').textContent };
  });
  ok(L('post-office: click opens bubble'), pb.vis === 'visible' && pb.name === office.extra.name && pb.address === office.extra.address, { pb, office: office.extra });
  await page.screenshot({ path: `${out}/post-office-${lang}-bubble.png` });
  await page.click('#post-office-bubble [data-post-office-zoom]');
  await page.waitForTimeout(3000);
  const zoomed = await ev(() => { const c = document.getElementById('post-office-map').state.cameraPosition; return { zoom: c.zoom, tilt: c.tilt }; });
  ok(L('post-office: bubble click zooms in'), Math.abs(zoomed.zoom - 18) < 0.1 && Math.abs(zoomed.tilt - 30) < 1, zoomed);
  await page.screenshot({ path: `${out}/post-office-${lang}-zoomed.png` });
  await page.mouse.click(1100, 200);
  await page.waitForTimeout(500);
  ok(L('post-office: map click closes'), await ev(() => getComputedStyle(document.getElementById('post-office-bubble')).visibility === 'hidden'), null);

  // ---------------------------------------------------------------- street tree
  const postMapHandle = await page.evaluateHandle(() => document.getElementById('post-office-map'));
  const prevPoStates = await page.evaluateHandle(() => [...document.getElementById('post-office-markers').states].slice(0, 50));
  await navigate(lang, 'street-tree');
  await page.waitForFunction(() => [...(document.getElementById('street-tree-markers')?.states ?? [])].length > 0, null, { timeout: 30000 });
  await settle(3000);
  const st = await ev(([before, postMap, prev]) => {
    const m = document.getElementById('map');
    const states = [...document.getElementById('street-tree-markers').states];
    return { same: before === m, postMapGone: !document.getElementById('post-office-map') && !postMap.isConnected && postMap.controller === null,
      prevGone: prev.every((s) => !m.controller.hasMarker(s)),
      n: states.length, on: m.controller.hasMarker(states[0]) && m.controller.hasMarker(states[states.length - 1]),
      design: m.state.mapDesignType.id, zoom: m.state.cameraPosition.zoom,
      note: document.querySelector('[data-street-tree-note]').textContent,
      title: document.querySelector('.control-panel-title').textContent.trim() };
  }, [mapHandle, postMapHandle, prevPoStates]);
  ok(L('nav post-office->street-tree: map persisted, own map destroyed, previous overlays gone'), st.same && st.postMapGone && st.prevGone, st);
  ok(L('street-tree: 144183 markers, tree style'), st.n === 144183 && st.on && st.design === 'street-tree' && Math.abs(st.zoom - 11) < 0.1, st);
  ok(L('street-tree: texts'), lang === 'ja'
    ? st.title === '街路樹（144,183件）' && /^144183 本・\d+ 種/.test(st.note)
    : st.title === 'Street Trees (144,183 markers)' && /^144183 trees, \d+ species/.test(st.note), st);
  await page.screenshot({ path: `${out}/street-tree-${lang}.png` });
  // Zoom to a tree at 17: relabel names some trees.
  const tree = await ev(() => { const s = [...document.getElementById('street-tree-markers').states][5000]; return { position: s.position, extra: s.extra }; });
  const moved = waitCamera('map');
  await ev((p) => document.getElementById('map').state.moveCameraTo(document.getElementById('map').state.cameraPosition.copy({ position: p, zoom: 17, bearing: 0, tilt: 0 }), 0), tree.position);
  await moved;
  await page.waitForTimeout(2500);
  const labelled = await ev(() => [...document.getElementById('street-tree-markers').states].filter((s) => s.icon?.label).length);
  ok(L('street-tree: relabel at zoom 17'), labelled > 0, labelled);
  await page.screenshot({ path: `${out}/street-tree-${lang}-z17.png` });
  const tpt = await screenPoint('map', tree.position);
  await page.mouse.click(tpt.x, tpt.y);
  await page.waitForTimeout(700);
  const tb = await ev(() => {
    const b = document.getElementById('street-tree-bubble');
    return { vis: getComputedStyle(b).visibility, species: b.querySelector('[data-tree-species]').textContent,
      height: b.querySelector('[data-tree-height]').textContent, road: b.querySelector('[data-tree-road]').textContent };
  });
  ok(L('street-tree: click opens record'), tb.vis === 'visible' && tb.species.length > 0 && / m$/.test(tb.height), { tb, tree: tree.extra });
  await page.screenshot({ path: `${out}/street-tree-${lang}-bubble.png` });
  await page.mouse.click(1100, 200);
  await page.waitForTimeout(500);
  ok(L('street-tree: map click closes'), await ev(() => getComputedStyle(document.getElementById('street-tree-bubble')).visibility === 'hidden'), null);

  // ---------------------------------------------------------------- back to label position
  const prevTreeStates = await page.evaluateHandle(() => [...document.getElementById('street-tree-markers').states].slice(0, 50));
  await navigate(lang, 'marker-label-position');
  await settle(2500);
  const back = await ev(([before, prev]) => {
    const m = document.getElementById('map');
    return { same: before === m, prevGone: prev.every((s) => !m.controller.hasMarker(s)), design: m.state.mapDesignType.id,
      moveEnd: m.onCameraMoveEnd === null, labels: [...document.getElementById('label-position-markers').states].every((s) => m.controller.hasMarker(s)),
      zoom: m.state.cameraPosition.zoom };
  }, [mapHandle, prevTreeStates]);
  ok(L('nav street-tree->label: map persisted, trees + callbacks + design reset'), back.same && back.prevGone && back.design !== 'street-tree' && back.moveEnd && back.labels && Math.abs(back.zoom - 15) < 0.1, back);
};
for (const lang of ['en', 'ja']) {
  for (let attempt = 1; ; attempt++) {
    const before = loads;
    const snapshot = { ...res };
    try {
      await runLanguage(lang);
      if (loads === before + 1) break;
      throw new Error(`reloaded ${loads - before - 1} time(s) during the run`);
    } catch (error) {
      if (attempt >= 5) { res[`${lang}: exception`] = String(error).split('\n').slice(0, 2).join(' '); break; }
      for (const k of Object.keys(res)) if (!(k in snapshot)) delete res[k];
      console.error(`${lang} attempt ${attempt} failed: ${String(error).split('\n')[0]}; retrying`);
    }
  }
}
try {

// ?camera= on street-tree
await gotoReady(`${BASE}/maplibre/street-tree/en?camera=35.6586,139.7454,16`);
await page.waitForTimeout(2000);
const qc = await ev(() => { const c = document.getElementById('map').state.cameraPosition; const gl = document.getElementById('map').controller.getMap(); return { lat: c.position.latitude, zoom: c.zoom,
  design: document.getElementById('map').state.mapDesignType.id, layers: gl.getStyle().layers.length }; });
ok('street-tree: direct load with ?camera= (camera + tree style)', Math.abs(qc.lat - 35.6586) < 0.001 && Math.abs(qc.zoom - 16) < 0.1 && qc.design === 'street-tree', qc);
await page.screenshot({ path: `${out}/street-tree-direct-camera.png` });

} catch (error) { res.exception = String(error).split('\n').slice(0, 3).join(' '); }

res.fullLoads = loads;
res.vite = viteLog;
res.errors = errors;
res.badResponses = bad;
console.log(JSON.stringify(res, null, 2));
await browser.close();
process.exit(Object.values(res).some((v) => typeof v === 'string' && v.startsWith('FAIL')) || errors.length || bad.length ? 1 : 0);
