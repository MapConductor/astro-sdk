// Info bubble pages + Marker Icons + Three.js: node scripts/smoke-bubbles.mjs <screenshot dir>  (BASE defaults to the dev server)
// info-bubble-simple, -styled, -multiple, -rich, marker (Marker Icons), threejs-object in en and ja,
// navigating between them with the sidebar (ClientRouter).
import { chromium } from 'playwright';
const BASE = process.env.BASE ?? 'http://localhost:4393';
const out = process.argv[2] ?? '.';
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
await page.routeWebSocket(/.*/, () => {}); // keep HMR reloads (other agents' edits) out of the run
const errors = [];
const bad = [];
page.on('console', (m) => { if (m.type() === 'error' && !m.text().startsWith('Failed to load resource')) errors.push(m.text()); });
page.on('pageerror', (e) => errors.push(String(e)));
page.on('response', (r) => { if (r.status() >= 400 && !/\/intro\/.*\.gif|dev-toolbar\/entrypoint\.js/.test(r.url())) bad.push(`${r.status()} ${r.url()}`); });
const res = {};
const ok = (name, cond, detail) => { res[name] = cond ? 'OK' : `FAIL ${JSON.stringify(detail)}`; };
const dismissIntro = () => page.evaluate(() => document.querySelector('[data-intro-close]')?.click());
const ev = (fn, arg) => page.evaluate(fn, arg);
const settle = async (ms = 1500) => { await page.waitForTimeout(ms); await dismissIntro(); await page.waitForTimeout(300); };

const gotoReady = async (url) => {
  for (let i = 0; i < 5; i++) {
    try {
      await page.goto(url);
      await page.waitForLoadState('load');
      await ev(() => document.getElementById('map').loaded);
      return;
    } catch { await page.waitForTimeout(2000); }
  }
  throw new Error(`map never loaded: ${url}`);
};

const navigate = async (lang, pageId) => {
  await page.click(`.desktop-sidebar a[href="/maplibre/${pageId}/${lang}"]`);
  await page.waitForFunction((p) => location.pathname === p, `/maplibre/${pageId}/${lang}`);
};

/** Screen point (page coords) of a geo point on the shared map. */
const screenPoint = (position) => ev(async (p) => {
  const m = document.getElementById('map');
  const o = await m.controller.holder.toScreenOffset(p);
  const r = m.getBoundingClientRect();
  return o ? { x: r.left + o.x, y: r.top + o.y } : null;
}, position);

/** A point of the map with nothing on it (top-left area, clear of the panel and controls). */
const emptyPoint = () => ev(() => { const r = document.getElementById('map').getBoundingClientRect(); return { x: r.left + 90, y: r.top + 90 }; });

/**
 * The bubble's state: visible, and where its tail tip (bottom-center) is against
 * the marker's projected point. The tip must be over the marker (dx ~ 0) and
 * above its anchor by at most the icon's height (0 <= dy < 120).
 */
const bubbleAt = async (bubbleId, markerPosition) => {
  const pt = markerPosition ? await screenPoint(markerPosition) : null;
  const b = await ev((id) => {
    const el = document.getElementById(id);
    if (!el) return null;
    const r = el.getBoundingClientRect();
    return { vis: getComputedStyle(el).visibility, x: r.left + r.width / 2, y: r.bottom, w: r.width, h: r.height, text: el.textContent.replace(/\s+/g, '') };
  }, bubbleId);
  if (!b || !pt) return { ...b, placed: false };
  const dx = b.x - pt.x;
  const dy = pt.y - b.y;
  return { ...b, dx: Math.round(dx * 10) / 10, dy: Math.round(dy * 10) / 10, placed: b.vis === 'visible' && Math.abs(dx) <= 2 && dy >= 0 && dy < 120 };
};

/** Counts pixels of a colour (within tol) in a box of the screenshot (reads the WebGL canvas too). */
const countColor = async (box, rgb, tol = 60) => {
  const png = await page.screenshot({ clip: box });
  return ev(async ([data, [r, g, b], t]) => {
    const img = new Image();
    img.src = `data:image/png;base64,${data}`;
    await img.decode();
    const c = document.createElement('canvas');
    c.width = img.width; c.height = img.height;
    const ctx = c.getContext('2d');
    ctx.drawImage(img, 0, 0);
    const d = ctx.getImageData(0, 0, c.width, c.height).data;
    let n = 0;
    for (let i = 0; i < d.length; i += 4) if (Math.abs(d[i] - r) + Math.abs(d[i + 1] - g) + Math.abs(d[i + 2] - b) < t) n++;
    return n;
  }, [png.toString('base64'), rgb, tol]);
};

const markerState = (id) => page.evaluateHandle((i) => document.getElementById(i).state, id);

const runLanguage = async (lang) => {
  const L = (s) => `${lang}: ${s}`;

  // ---------------------------------------------------------------- simple
  await gotoReady(`${BASE}/maplibre/info-bubble-simple/${lang}`);
  await settle(2000);
  const mapHandle = await page.evaluateHandle(() => document.getElementById('map'));
  const simpleState = await markerState('simple-text-bubble');
  const si = await ev((s) => {
    const m = document.getElementById('map');
    const c = m.state.cameraPosition;
    return { on: m.controller.hasMarker(s), label: s.icon.label, zoom: c.zoom, lat: c.position.latitude, lang: document.documentElement.lang };
  }, simpleState);
  ok(L('simple: marker on map, camera'), si.on && si.label === 'SF' && Math.abs(si.zoom - 10) < 0.1 && Math.abs(si.lat - 37.7749) < 0.01 && si.lang === lang, si);
  const sfPos = await ev((s) => s.position, simpleState);
  let b = await bubbleAt('simple-bubble', sfPos);
  ok(L('simple: bubble open at first, at the marker'), b.placed && b.text === 'SanFrancisco-TheGoldenGateCity', b);
  await page.screenshot({ path: `${out}/simple-${lang}.png` });
  let e = await emptyPoint();
  await page.mouse.click(e.x, e.y);
  await page.waitForTimeout(500);
  b = await bubbleAt('simple-bubble', sfPos);
  ok(L('simple: map click closes'), b.vis === 'hidden', b);
  let pt = await screenPoint(sfPos);
  await page.mouse.click(pt.x, pt.y - 15);
  await page.waitForTimeout(500);
  b = await bubbleAt('simple-bubble', sfPos);
  ok(L('simple: marker click opens'), b.placed, b);

  // ---------------------------------------------------------------- styled
  await navigate(lang, 'info-bubble-styled');
  await settle(2000);
  const styledState = await markerState('styled-bubble-marker');
  const st = await ev(([before, prev, s]) => {
    const m = document.getElementById('map');
    return { same: before === m, prevGone: !m.controller.hasMarker(prev), simpleBubbleGone: !document.getElementById('simple-bubble'),
      clickReset: m.onMapClick === null, on: m.controller.hasMarker(s), zoom: m.state.cameraPosition.zoom,
      lat: m.state.cameraPosition.position.latitude,
      title: document.querySelector('.control-panel-title').textContent.trim(),
      rows: [...document.querySelectorAll('.swatch-row-label')].map((x) => x.textContent).join(','),
      selected: [...document.querySelectorAll('.color-swatch.selected')].map((x) => x.dataset.color).join(',') };
  }, [mapHandle, simpleState, styledState]);
  ok(L('nav simple->styled: map persisted, previous marker + bubble + callbacks gone'), st.same && st.prevGone && st.simpleBubbleGone && st.clickReset, st);
  ok(L('styled: marker, camera, texts'), st.on && Math.abs(st.zoom - 14) < 0.1 && Math.abs(st.lat - 35.6812) < 0.01
    && st.selected === '#ffffff,#111827,#111827,#ef4444'
    && (lang === 'ja' ? st.title === 'スタイル付き吹き出し' && st.rows === '塗り,枠線,文字,マーカー' : st.title === 'Styled Bubble' && st.rows === 'Fill,Stroke,Font,Marker'), st);
  const stPos = await ev((s) => s.position, styledState);
  b = await bubbleAt('styled-bubble', stPos);
  ok(L('styled: bubble open, at the marker'), b.placed && b.text === (lang === 'ja' ? 'カスタムスタイル吹き出し' : 'CustomStyledBubble'), b);
  const look = () => ev(() => {
    const box = document.querySelector('#styled-bubble .mc-info-bubble');
    const cs = getComputedStyle(box);
    return { widthVar: box.style.getPropertyValue('--mc-bubble-border-width'), bg: cs.backgroundColor, border: cs.borderTopColor, width: cs.borderTopWidth, radius: cs.borderTopLeftRadius, padding: cs.paddingTop,
      color: getComputedStyle(document.querySelector('[data-styled-bubble-text]')).color };
  });
  const look0 = await look();
  ok(L('styled: initial look'), look0.bg === 'rgb(255, 255, 255)' && look0.border === 'rgb(17, 24, 39)' && look0.width === '2px' && look0.radius === '6px' && look0.padding === '10px' && look0.color === 'rgb(17, 24, 39)', look0);
  await page.click('[data-swatch-row="fill"] [data-color="#eab308"]');
  await page.click('[data-swatch-row="stroke"] [data-color="#3b82f6"]');
  await page.click('[data-swatch-row="font"] [data-color="#a855f7"]');
  await page.click('[data-swatch-row="marker"] [data-color="#22c55e"]');
  const setRange = (id, v) => ev(([i, value]) => { const input = document.querySelector(`#${i} input`); input.value = String(value); input.dispatchEvent(new Event('input', { bubbles: true })); }, [id, v]);
  await setRange('styled-stroke-width', 0.5);
  const hBefore = b.h;
  await setRange('styled-marker-scale', 2);
  await page.waitForTimeout(700);
  const look1 = await look();
  const icon = await ev((s) => ({ fill: s.icon.fillColor, scale: s.icon.scale }), styledState);
  ok(L('styled: swatches + stroke width restyle the bubble'), look1.bg === 'rgb(234, 179, 8)' && look1.border === 'rgb(59, 130, 246)' && look1.widthVar === '0.5px' && look1.width !== look0.width && look1.color === 'rgb(168, 85, 247)', look1);
  ok(L('styled: marker colour + scale'), icon.fill === '#22c55e' && icon.scale === 2, icon);
  const b2 = await bubbleAt('styled-bubble', stPos);
  ok(L('styled: bubble re-placed on the scaled marker'), b2.placed && b2.dy > b.dy + 15 && b2.h < hBefore, { before: b, after: b2 });
  const sliderTexts = await ev(() => [...document.querySelectorAll('[data-slider-value]')].map((x) => x.textContent).join(','));
  ok(L('styled: slider values'), sliderTexts === '0.50,2.00', sliderTexts);
  await page.screenshot({ path: `${out}/styled-${lang}.png` });

  // ---------------------------------------------------------------- multiple
  await navigate(lang, 'info-bubble-multiple');
  await page.waitForFunction(() => [...(document.getElementById('multiple-bubble-markers')?.states ?? [])].length === 3, null, { timeout: 10000 });
  await settle(2000);
  const mu = await ev(([before, prev]) => {
    const m = document.getElementById('map');
    const states = [...document.getElementById('multiple-bubble-markers').states];
    return { same: before === m, prevGone: !m.controller.hasMarker(prev), styledBubbleGone: !document.getElementById('styled-bubble'),
      panelGone: !document.querySelector('[data-swatch-row]'), n: states.length, all: states.every((s) => m.controller.hasMarker(s)),
      labels: states.map((s) => s.icon.label).join(','), zoom: m.state.cameraPosition.zoom, tilt: m.state.cameraPosition.tilt };
  }, [mapHandle, styledState]);
  ok(L('nav styled->multiple: map persisted, previous marker + bubble + panel gone'), mu.same && mu.prevGone && mu.styledBubbleGone && mu.panelGone, mu);
  ok(L('multiple: 3 markers, camera'), mu.n === 3 && mu.all && mu.labels === '1,2,3' && Math.abs(mu.zoom - 15) < 0.1 && Math.abs(mu.tilt - 45) < 1, mu);
  const mpos = await ev(() => [...document.getElementById('multiple-bubble-markers').states].map((s) => s.position));
  const all = async () => Promise.all([0, 1, 2].map((i) => bubbleAt(`multiple-bubble-${i}`, mpos[i])));
  let bs = await all();
  ok(L('multiple: 3 bubbles open at first, each at its marker'), bs.every((x) => x.placed) && bs.map((x) => x.text).join('|') === 'RestaurantATaptoclose|HotelBTaptoclose|ShopCTaptoclose', bs);
  await page.screenshot({ path: `${out}/multiple-${lang}.png` });
  pt = await screenPoint(mpos[0]);
  await page.mouse.click(pt.x, pt.y - 15);
  await page.waitForTimeout(500);
  bs = await all();
  ok(L('multiple: marker click toggles its bubble off'), bs[0].vis === 'hidden' && bs[1].placed && bs[2].placed, bs);
  await page.mouse.click(pt.x, pt.y - 15);
  await page.waitForTimeout(500);
  bs = await all();
  ok(L('multiple: marker click toggles it back on'), bs.every((x) => x.placed), bs);
  await page.click('#multiple-bubble-1 button');
  await page.waitForTimeout(500);
  bs = await all();
  ok(L('multiple: bubble click closes it'), bs[1].vis === 'hidden' && bs[0].placed && bs[2].placed, bs);
  e = await emptyPoint();
  await page.mouse.click(e.x, e.y);
  await page.waitForTimeout(500);
  bs = await all();
  ok(L('multiple: map click closes all'), bs.every((x) => x.vis === 'hidden'), bs);

  // ---------------------------------------------------------------- rich
  const prevMulti = await page.evaluateHandle(() => [...document.getElementById('multiple-bubble-markers').states]);
  await navigate(lang, 'info-bubble-rich');
  await settle(2000);
  const richState = await markerState('golden-gate-park');
  const ri = await ev(([before, prev, s]) => {
    const m = document.getElementById('map');
    return { same: before === m, prevGone: prev.every((x) => !m.controller.hasMarker(x)), bubblesGone: !document.getElementById('multiple-bubble-0'),
      on: m.controller.hasMarker(s), label: s.icon.label, zoom: m.state.cameraPosition.zoom,
      filled: document.querySelectorAll('#rich-bubble .rating-stars .filled').length,
      stars: document.querySelectorAll('#rich-bubble .rating-stars span').length };
  }, [mapHandle, prevMulti, richState]);
  ok(L('nav multiple->rich: map persisted, previous markers + bubbles gone'), ri.same && ri.prevGone && ri.bubblesGone, ri);
  ok(L('rich: marker, camera, stars'), ri.on && ri.label === '🌳' && Math.abs(ri.zoom - 10) < 0.1 && ri.filled === 4 && ri.stars === 5, ri);
  const rPos = await ev((s) => s.position, richState);
  b = await bubbleAt('rich-bubble', rPos);
  const rlook = await ev(() => { const cs = getComputedStyle(document.querySelector('#rich-bubble .mc-info-bubble')); return { padding: cs.paddingTop, radius: cs.borderTopLeftRadius }; });
  ok(L('rich: bubble open at first, at the marker, padding 16 / radius 12'), b.placed && b.text.startsWith('GoldenGateParkAlargeurbanpark') && b.text.endsWith('4.5/5')
    && rlook.padding === '16px' && rlook.radius === '12px', { b, rlook });
  await page.screenshot({ path: `${out}/rich-${lang}.png` });
  e = await emptyPoint();
  await page.mouse.click(e.x, e.y);
  await page.waitForTimeout(500);
  ok(L('rich: map click closes'), (await bubbleAt('rich-bubble', rPos)).vis === 'hidden', null);
  pt = await screenPoint(rPos);
  await page.mouse.click(pt.x, pt.y - 15);
  await page.waitForTimeout(500);
  b = await bubbleAt('rich-bubble', rPos);
  ok(L('rich: marker click opens'), b.placed, b);

  // ---------------------------------------------------------------- marker icons
  await navigate(lang, 'marker');
  await page.waitForFunction(() => [...(document.getElementById('marker-icons')?.states ?? [])].length > 0, null, { timeout: 15000 });
  await settle(2500);
  const mi = await ev(([before, prev]) => {
    const m = document.getElementById('map');
    const states = [...document.getElementById('marker-icons').states];
    return { same: before === m, prevGone: !m.controller.hasMarker(prev), richBubbleGone: !document.getElementById('rich-bubble'),
      n: states.length, all: states.every((s) => m.controller.hasMarker(s)), ids: states.map((s) => s.id).join(','),
      kinds: states.map((s) => s.icon?.constructor.name ?? 'null').join(','), zoom: m.state.cameraPosition.zoom,
      loadingHidden: document.getElementById('marker-icons-loading').hidden,
      bubbleHidden: getComputedStyle(document.getElementById('marker-icons-bubble')).visibility === 'hidden' };
  }, [mapHandle, richState]);
  ok(L('nav rich->marker icons: map persisted, previous marker + bubble gone'), mi.same && mi.prevGone && mi.richBubbleGone, mi);
  ok(L('marker icons: 19 markers on map, in the Vue order'), mi.n === 19 && mi.all && mi.loadingHidden && mi.bubbleHidden && Math.abs(mi.zoom - 15) < 0.1
    && mi.ids === 'default-scale-0-7,default-scale-1-0,default-scale-1-4,default-scale-2-1,default,default-yellow,default-labeled,drawable-human,drawable-launcher,image-weather,image-label,circle-icon,flag-icon,teardrop-pin-icon,rounded-square-pin-icon,thumbnail-pin-icon,photo-card-pin-icon,round-info-bubble-icon,right-tail-info-bubble-icon', mi);
  await page.screenshot({ path: `${out}/marker-icons-${lang}.png` });
  // ImageIcon(url): drawn once its image has loaded (the sun of the weather icon, #facc15).
  const weatherPt = await screenPoint(await ev(() => [...document.getElementById('marker-icons').states].find((s) => s.id === 'image-weather').position));
  const sun = await countColor({ x: weatherPt.x - 30, y: weatherPt.y - 55, width: 60, height: 60 }, [250, 204, 21], 60);
  ok(L('marker icons: ImageIcon(url) drawn after its image loads'), sun > 100, sun);
  for (const [id, offsetY, first] of [['default-yellow', -15, 'DefaultIcon('], ['teardrop-pin-icon', -15, 'TeardropPinIcon('], ['default', -15, 'DefaultIcon()']]) {
    const s = await ev((i) => { const x = [...document.getElementById('marker-icons').states].find((y) => y.id === i); return { position: x.position, extra: x.extra }; }, id);
    pt = await screenPoint(s.position);
    await page.mouse.click(pt.x, pt.y + offsetY);
    await page.waitForTimeout(600);
    b = await bubbleAt('marker-icons-bubble', s.position);
    const pre = await ev(() => document.querySelector('[data-marker-icon-code]').textContent);
    ok(L(`marker icons: click ${id} opens its code at the marker`), b.placed && pre === s.extra && pre.startsWith(first), { b, pre });
    if (id === 'default-yellow') await page.screenshot({ path: `${out}/marker-icons-${lang}-bubble.png` });
  }
  e = await emptyPoint();
  await page.mouse.click(e.x, e.y);
  await page.waitForTimeout(500);
  ok(L('marker icons: map click closes'), (await bubbleAt('marker-icons-bubble', null)).vis === 'hidden', null);

  // ---------------------------------------------------------------- three.js
  const prevIcons = await page.evaluateHandle(() => [...document.getElementById('marker-icons').states]);
  await navigate(lang, 'threejs-object');
  await settle(2500);
  const th = await ev(([before, prev]) => {
    const m = document.getElementById('map');
    const c = m.state.cameraPosition;
    return { same: before === m, prevGone: prev.every((x) => !m.controller.hasMarker(x)), bubbleGone: !document.getElementById('marker-icons-bubble'),
      canvases: document.querySelectorAll('#map .three-map-overlay').length, zoom: c.zoom, tilt: c.tilt, lat: c.position.latitude,
      title: document.querySelector('.control-panel-title').textContent.trim(), text: document.querySelector('.control-panel-body p').textContent.trim() };
  }, [mapHandle, prevIcons]);
  ok(L('nav marker icons->three.js: map persisted, previous markers + bubble gone'), th.same && th.prevGone && th.bubbleGone, th);
  ok(L('three.js: one canvas over the map, camera, texts'), th.canvases === 1 && Math.abs(th.zoom - 16) < 0.1 && Math.abs(th.tilt - 45) < 1 && Math.abs(th.lat - 35.6812) < 0.001
    && th.title === 'Three.js' && (lang === 'ja' ? th.text.startsWith('回転する立体') : th.text.startsWith('The rotating 3D object')), th);
  const tokyo = { latitude: 35.6812, longitude: 139.7671 };
  const orangeAt = async () => { const p = await screenPoint(tokyo); return countColor({ x: p.x - 60, y: p.y - 110, width: 120, height: 120 }, [249, 115, 22], 90); };
  const o1 = await orangeAt();
  ok(L('three.js: object drawn at Tokyo Station'), o1 > 150, o1);
  await page.screenshot({ path: `${out}/threejs-${lang}.png` });
  // Pan: the object follows the coordinate.
  await ev(() => { const m = document.getElementById('map'); const c = m.state.cameraPosition; m.state.moveCameraTo(c.copy({ position: { latitude: 35.6795, longitude: 139.7690 } }), 0); });
  await page.waitForTimeout(1000);
  const o2 = await orangeAt();
  ok(L('three.js: object follows a pan'), o2 > 150, o2);
  await page.screenshot({ path: `${out}/threejs-${lang}-panned.png` });

  // ---------------------------------------------------------------- back to simple
  await navigate(lang, 'info-bubble-simple');
  await settle(2000);
  const back = await ev((before) => {
    const m = document.getElementById('map');
    return { same: before === m, canvasGone: document.querySelectorAll('.three-map-overlay').length === 0 };
  }, mapHandle);
  const sfPos2 = await ev(() => document.getElementById('simple-text-bubble').state.position);
  b = await bubbleAt('simple-bubble', sfPos2);
  ok(L('nav three.js->simple: canvas removed, bubble open again'), back.same && back.canvasGone && b.placed, { back, b });
};

// A dev-server hiccup (another agent's edit: a 500 / re-optimized deps) restarts the language's run.
for (const lang of ['en', 'ja']) {
  for (let attempt = 1; ; attempt++) {
    const snapshot = { ...res };
    const errorCount = errors.length;
    const badCount = bad.length;
    try {
      await runLanguage(lang);
      if (bad.slice(badCount).some((r) => r.startsWith('500') || r.startsWith('504'))) throw new Error(`dev server: ${bad.slice(badCount).join(', ')}`);
      break;
    } catch (error) {
      const message = String(error).split('\n').slice(0, 3).join(' ');
      if (attempt >= 4) { res[`${lang}: exception`] = `FAIL ${message}`; break; }
      for (const k of Object.keys(res)) if (!(k in snapshot)) delete res[k];
      errors.splice(errorCount);
      bad.splice(badCount);
      console.error(`${lang} attempt ${attempt} failed: ${message}; retrying`);
      await page.waitForTimeout(3000);
    }
  }
}

// Direct loads (first visit runs the page script after the map is created).
try {
  for (const [pageId, check] of [
    ['threejs-object', () => document.querySelectorAll('#map .three-map-overlay').length === 1],
    ['info-bubble-styled', () => getComputedStyle(document.getElementById('styled-bubble')).visibility === 'visible'],
    ['marker', () => [...document.getElementById('marker-icons').states].length === 19],
  ]) {
    await gotoReady(`${BASE}/maplibre/${pageId}/en`);
    await settle(2500);
    ok(`direct load ${pageId}`, await ev(check), null);
  }
} catch (error) { res.exception = `FAIL ${String(error).split('\n').slice(0, 3).join(' ')}`; }

res.errors = errors;
res.badResponses = bad;
console.log(JSON.stringify(res, null, 2));
await browser.close();
process.exit(Object.values(res).some((v) => typeof v === 'string' && v.startsWith('FAIL')) || errors.length || bad.length ? 1 : 0);
