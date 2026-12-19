// "map" group pages: node scripts/smoke-map.mjs <screenshot dir>  (BASE defaults to the dev server)
// map-design, fit-bounds, camera-restriction, tilt, ui-settings, visible-region, projected-coordinates.
import { chromium } from 'playwright';
const BASE = process.env.BASE ?? 'http://localhost:4393';
const out = process.argv[2] ?? '.';
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
const errors = [];
const navs = [];
page.on('console', (m) => {
  if (m.type() !== 'error') return;
  const url = m.location()?.url ?? '';
  if (/\/intro\/.*\.gif/.test(url) || /\/intro\/.*\.gif/.test(m.text())) return;
  errors.push(`${location()} ${m.text()} ${url}`);
});
page.on('framenavigated', (f) => { if (f === page.mainFrame()) navs.push(f.url()); });
page.on('pageerror', (e) => errors.push(`${location()} ${String(e)}`));
const location = () => { try { return new URL(page.url()).pathname; } catch { return '?'; } };
const res = {};
const ok = (name, cond, detail) => { res[name] = cond ? 'OK' : `FAIL ${JSON.stringify(detail)}`; };
const dismissIntro = () => page.evaluate(() => document.querySelector('[data-intro-close]')?.click());
const ev = (fn, arg) => page.evaluate(fn, arg).catch((e) => ({ error: e.message.split('\n')[0], at: location() }));
const camera = () => ev(() => {
  const c = document.getElementById('map').state.cameraPosition;
  return { lat: c.position.latitude, lng: c.position.longitude, zoom: c.zoom, bearing: c.bearing, tilt: c.tilt };
});
/** Screen position (page coords) of a geo point on the map. */
const screenOf = (point) => ev(async (p) => {
  const m = document.getElementById('map');
  const o = await m.controller.holder.toScreenOffset(p);
  const r = m.getBoundingClientRect();
  return { x: r.left + o.x, y: r.top + o.y };
}, point);
let mapHandle = null;
async function visit(slug, lang, wait = 2500) {
  const href = `/maplibre/${slug}/${lang}`;
  if (!mapHandle) {
    // The dev server may reload once (dependency optimization): settle first.
    for (let i = 0; i < 3; i++) {
      await page.goto(`${BASE}${href}`);
      await page.waitForTimeout(3000);
      if (await page.evaluate(() => !!document.getElementById('map')).catch(() => false)) break;
    }
  } else if (location().endsWith(`/${slug}/${new URL(page.url()).pathname.split('/').at(-1)}`) || !(await page.$(`.desktop-sidebar a[href="${href}"]`))) {
    // Same page in another language (or a link the sidebar lists in another language): the language selector.
    if (!location().includes(`/${slug}/`)) {
      const current = location().split('/').at(-1);
      await page.click(`.desktop-sidebar a[href="/maplibre/${slug}/${current}"]`);
      await page.waitForFunction((h) => location.pathname === h, `/maplibre/${slug}/${current}`);
    }
    await page.selectOption('[data-testid="language-select"]', href);
    await page.waitForFunction((h) => location.pathname === h, href);
  } else {
    await page.click(`.desktop-sidebar a[href="${href}"]`);
    await page.waitForFunction((h) => location.pathname === h, href);
  }
  await page.evaluate(() => document.getElementById('map').loaded);
  await page.waitForTimeout(wait); await dismissIntro();
  const handle = await page.evaluateHandle(() => document.getElementById('map'));
  if (mapHandle) {
    let same;
    try { same = await ev(([a, b]) => a === b, [mapHandle, handle]); } catch (e) { same = `reloaded? ${e.message.split('\n')[0]}`; }
    ok(`nav ${slug}/${lang}: map persisted`, same === true, same);
  }
  mapHandle = handle;
}
/** The callbacks a page leaves on the shared map (checked after leaving it). */
const callbacks = () => ev(() => {
  const m = document.getElementById('map');
  return { click: !!m.onMapClick, move: !!m.onCameraMove, end: !!m.onCameraMoveEnd };
});
const shot = (name) => page.screenshot({ path: `${out}/${name}.png` });

// ---------------------------------------------------------------- map-design (en)
await visit('map-design', 'en');
const d0 = await ev(() => ({
  hidden: document.getElementById('map-design-selector').hidden,
  value: document.getElementById('map-design-select').value,
  options: [...document.querySelectorAll('#map-design-select option')].map((o) => o.textContent),
  design: document.getElementById('map').state.mapDesignType.id,
}));
ok('map-design: selector', !d0.hidden && d0.options.length === 9 && d0.value === d0.design, d0);
const cam0 = await camera();
ok('map-design: camera', Math.abs(cam0.lat - 21.382314) < 0.01 && Math.abs(cam0.zoom - 12) < 0.1, cam0);
const tonerId = await ev(() => [...document.querySelectorAll('#map-design-select option')].find((o) => o.textContent === 'MapTilerTonerEn').value);
await page.selectOption('#map-design-select', tonerId);
await page.waitForTimeout(3000);
const d1 = await ev(() => ({ design: document.getElementById('map').state.mapDesignType.id, value: document.getElementById('map-design-select').value }));
ok('map-design: change applies', d1.design === tonerId && d1.value === tonerId, d1);
await shot('map-design-en');
const defaultDesign = d0.design;

// ---------------------------------------------------------------- fit-bounds (en, then ja)
await visit('fit-bounds', 'en');
ok('map-design: design reset on leave', (await ev(() => document.getElementById('map').state.mapDesignType.id)) === defaultDesign, null);
const fb = await ev(() => {
  const m = document.getElementById('map');
  return { marker: m.controller.hasMarker(document.getElementById('fitbounds_marker').state),
    title: document.querySelector('.control-panel-title').textContent };
});
ok('fit-bounds: marker', fb.marker && fb.title === 'Fit Bounds', fb);
const camFb0 = await camera();
ok('fit-bounds: camera', Math.abs(camFb0.lat - 35.68) < 0.01 && Math.abs(camFb0.zoom - 10) < 0.1, camFb0);
{
  const from = await screenOf({ latitude: 35.68, longitude: 139.76 });
  await page.mouse.move(from.x, from.y - 15);
  await page.mouse.down();
  for (let i = 1; i <= 10; i++) await page.mouse.move(from.x + 15 * i, from.y - 15 + 10 * i);
  await page.waitForTimeout(300);
  const during = await ev(() => {
    const m = document.getElementById('map');
    const states = [...document.getElementById('fitbounds-polygons').states];
    return { n: states.length, on: states.every((s) => m.controller.hasPolygon(s)), id: states[0]?.id };
  });
  ok('fit-bounds: rectangle while dragging', during.n === 1 && during.on && during.id === 'fitbounds_polygon', during);
  await shot('fit-bounds-dragging');
  await page.mouse.up();
  await page.waitForTimeout(800);
  const after = await camera();
  ok('fit-bounds: fits on drop', after.zoom > camFb0.zoom + 1, after);
  await page.waitForTimeout(1200);
  const gone = await ev(() => [...document.getElementById('fitbounds-polygons').states].length);
  ok('fit-bounds: rectangle cleared after 1.5 s', gone === 0, gone);
}
await visit('fit-bounds', 'ja');
ok('fit-bounds: ja title', (await ev(() => document.querySelector('.control-panel-title').textContent)) === '範囲にフィット', null);
await shot('fit-bounds-ja');

// ---------------------------------------------------------------- camera-restriction (ja, then en)
await visit('camera-restriction', 'ja');
const crPoly = await ev(() => document.getElementById('map').controller.hasPolygon(document.getElementById('camera-restriction-bounds').state));
ok('camera-restriction: polygon', crPoly, crPoly);
ok('camera-restriction: ja texts', (await ev(() => document.querySelector('[data-testid="moveOutside"]').textContent.trim())) === '範囲外へ移動', null);
const fbMarkerGone = await ev(() => !document.getElementById('fitbounds_marker'));
ok('camera-restriction: fit-bounds marker gone', fbMarkerGone, null);
await page.click('[data-testid="moveOutside"]');
await page.waitForTimeout(1500);
let c = await camera();
ok('camera-restriction: move outside clamped', c.lat <= 35.75 + 1e-3 && c.lng <= 139.85 + 1e-3, c);
await page.click('[data-testid="zoomOverMax"]');
await page.waitForTimeout(1500);
c = await camera();
ok('camera-restriction: zoom > max clamped', c.zoom <= 16.01, c);
await page.click('[data-testid="zoomUnderMin"]');
await page.waitForTimeout(1500);
c = await camera();
ok('camera-restriction: zoom < min clamped', c.zoom >= 11.99, c);
const readout = await ev(() => document.querySelector('[data-testid="cameraReadout"]').textContent);
ok('camera-restriction: readout', /^35\.\d{5},139\.\d{5},\d+\.\d{2}$/.test(readout), readout);
await shot('camera-restriction-ja');
await page.click('[data-testid="restrictionToggle"]');
await page.click('[data-testid="zoomUnderMin"]');
await page.waitForTimeout(1500);
c = await camera();
ok('camera-restriction: off lets zoom 8', Math.abs(c.zoom - 8) < 0.1, c);
await page.click('[data-testid="restrictionToggle"]');
await page.click('[data-testid="resetCamera"]');
await page.waitForTimeout(1500);
c = await camera();
ok('camera-restriction: reset', Math.abs(c.zoom - 14) < 0.1 && Math.abs(c.lat - 35.681236) < 1e-3, c);
await visit('camera-restriction', 'en');
ok('camera-restriction: en text', (await ev(() => document.querySelector('[data-testid="moveOutside"]').textContent.trim())) === 'Move outside', null);

// ---------------------------------------------------------------- tilt (en, then ja)
await visit('tilt', 'en', 3500);
const ti = await ev(() => {
  const m = document.getElementById('map');
  const markers = [...document.getElementById('tilt-markers').states];
  const circles = [...document.getElementById('tilt-anchors').states];
  return { markers: markers.length, onMap: markers.every((s) => m.controller.hasMarker(s)),
    circles: circles.length, circlesOn: circles.every((s) => m.controller.hasCircle(s)),
    loadingHidden: document.getElementById('tilt-loading').hidden, crGone: !document.getElementById('camera-restriction-bounds') };
});
ok('tilt: 41 markers + 41 circles', ti.markers === 41 && ti.onMap && ti.circles === 41 && ti.circlesOn && ti.loadingHidden && ti.crGone, ti);
c = await camera();
ok('tilt: camera (bearing 270)', Math.abs(c.zoom - 17) < 0.1 && Math.abs(((c.bearing % 360) + 360) % 360 - 270) < 0.5 && c.tilt === 0, c);
const restrictionGone = await ev(() => document.getElementById('map').params?.cameraRestriction ?? null);
ok('camera-restriction: restriction removed on leave', restrictionGone === null, restrictionGone);
await shot('tilt-en-0');
await ev(() => { const i = document.querySelector('#tilt-slider input'); i.value = '45'; i.dispatchEvent(new Event('input')); });
await page.waitForTimeout(1200);
c = await camera();
const label = await ev(() => document.querySelector('#tilt-slider [data-slider-value]').textContent);
const diag = await ev(() => document.querySelector('#tilt-camera-diagram circle').getAttribute('cx'));
ok('tilt: slider tilts', Math.abs(c.tilt - 45) < 1 && label === '45°' && diag !== '140', { c, label, diag });
await shot('tilt-en-45');
{
  const center = await screenOf({ latitude: 48.858140690309604, longitude: 2.2945027576710344 });
  await page.mouse.click(center.x, center.y - 20);
  await page.waitForTimeout(300);
  const anim = await ev(() => document.getElementById('tilt-markers').states[Symbol.iterator]().next().value.animation);
  ok('tilt: click bounces', anim !== null && anim !== undefined, anim);
}
await visit('tilt', 'ja', 3500);
ok('tilt: ja label', (await ev(() => document.querySelector('.control-panel-title').textContent)) === '傾き', null);
c = await camera();
ok('tilt: revisit resets tilt', c.tilt === 0, c);

// ---------------------------------------------------------------- ui-settings (ja, then en)
await visit('ui-settings', 'ja');
const us0 = await ev(() => ({ boxes: [...document.querySelectorAll('[data-gesture]')].map((i) => i.checked),
  labels: [...document.querySelectorAll('.checkbox-control span')].map((s) => s.textContent),
  tiltGone: !document.getElementById('tilt-markers') }));
ok('ui-settings: checkboxes', us0.boxes.length === 4 && us0.boxes.every(Boolean) && us0.labels[0] === 'スクロール' && us0.tiltGone, us0);
const drag = async () => {
  const before = await camera();
  await page.mouse.move(640, 500); await page.mouse.down();
  for (let i = 1; i <= 8; i++) await page.mouse.move(640 + 20 * i, 500 + 10 * i);
  await page.mouse.up(); await page.waitForTimeout(800);
  const after = await camera();
  return Math.abs(after.lng - before.lng) > 1e-4;
};
ok('ui-settings: pan works by default', await drag(), null);
await page.click('[data-gesture="scrollGesture"]');
const us1 = await ev(() => document.getElementById('map').state.uiSettings);
ok('ui-settings: scroll off in state', us1.scrollGesture === false && us1.zoomGesture === true, us1);
ok('ui-settings: pan blocked', !(await drag()), null);
const readoutUs = await ev(() => document.querySelector('[data-testid="camera-readout"]').textContent);
ok('ui-settings: camera readout', readoutUs.split(',').length === 5, readoutUs);
await shot('ui-settings-ja');
await visit('ui-settings', 'en');
const us2 = await ev(() => ({ s: document.getElementById('map').state.uiSettings, boxes: [...document.querySelectorAll('[data-gesture]')].map((i) => i.checked), label: document.querySelector('.checkbox-control span').textContent }));
ok('ui-settings: reset on leave (en)', us2.s.scrollGesture === true && us2.boxes.every(Boolean) && us2.label === 'Pan', us2);
await page.click('[data-gesture="scrollGesture"]');

// ---------------------------------------------------------------- visible-region (en, then ja)
await visit('visible-region', 'en');
ok('ui-settings: uiSettings reset after leaving', (await ev(() => document.getElementById('map').state.uiSettings.scrollGesture)) === true, null);
const vr0 = await ev(() => Object.fromEntries([...document.querySelectorAll('[data-visible-region]')].map((e) => [e.dataset.visibleRegion, e.textContent])));
ok('visible-region: initial values', /^21\.\d+,-157\.\d+$/.test(vr0.center) && vr0.zoom === '10.00', vr0);
ok('visible-region: corners', vr0.farLeft !== 'Unavailable' && vr0.bounds !== 'Unavailable', vr0);
await page.mouse.move(640, 500); await page.mouse.down();
for (let i = 1; i <= 8; i++) await page.mouse.move(640 - 20 * i, 500);
await page.mouse.up(); await page.waitForTimeout(800);
const vr1 = await ev(() => document.querySelector('[data-visible-region="center"]').textContent);
ok('visible-region: updates on move', vr1 !== vr0.center, { vr0: vr0.center, vr1 });
await shot('visible-region-en');
await visit('visible-region', 'ja');
const vrJa = await ev(() => document.querySelector('.control-panel-title').textContent);
ok('visible-region: ja', vrJa === '表示領域', vrJa);
await shot('visible-region-ja');

// ---------------------------------------------------------------- projected-coordinates (ja, then en)
await visit('projected-coordinates', 'ja');
const pc0 = await ev(() => ({ system: document.getElementById('projected-system').textContent,
  center: document.querySelector('[data-projected="center-point"]').textContent,
  projected: document.querySelector('[data-projected="center-projected"]').textContent,
  back: document.querySelector('[data-projected="center-back"]').textContent,
  tapped: document.querySelector('[data-projected="tapped-point"]').textContent }));
ok('projected: center line', pc0.system.length > 0 && pc0.system !== '取得できません' && /^35\.\d+,139\.\d+$/.test(pc0.center) && pc0.projected.startsWith('x=') && /error 0\.0\d\d m/.test(pc0.back) && pc0.tapped === '取得できません', pc0);
await page.mouse.click(900, 300);
await page.waitForTimeout(1200);
const pc1 = await ev(() => {
  const m = document.getElementById('map');
  const states = [...document.getElementById('projected-markers').states];
  return { n: states.length, ids: states.map((s) => s.id), on: states.every((s) => m.controller.hasMarker(s)),
    tapped: document.querySelector('[data-projected="tapped-point"]').textContent,
    back: document.querySelector('[data-projected="tapped-back"]').textContent };
});
ok('projected: tap drops T + P', pc1.n === 2 && pc1.on && pc1.ids[0].startsWith('projected-tapped-') && pc1.tapped !== '取得できません' && /error 0\.0\d\d m/.test(pc1.back), pc1);
await shot('projected-ja');
await page.mouse.click(700, 400);
await page.waitForTimeout(800);
const pc2 = await ev(() => [...document.getElementById('projected-markers').states].map((s) => s.id));
ok('projected: second tap replaces', pc2.length === 2 && pc2[0] !== pc1.ids[0], pc2);
await visit('projected-coordinates', 'en');
ok('projected: en text', (await ev(() => document.querySelector('[data-projected="tapped-point"]').textContent)) === 'Unavailable', null);

// ---------------------------------------------------------------- leaving: callbacks / overlays gone
await visit('map-design', 'ja');
const left = await callbacks();
ok('leave: callbacks cleared', !left.click && !left.move && !left.end, left);
ok('leave: projected markers gone', await ev(() => !document.getElementById('projected-markers')), null);
await shot('map-design-ja');

res.errors = errors;
console.log(JSON.stringify(res, null, 2));
await browser.close();
