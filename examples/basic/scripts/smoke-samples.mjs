// Sample pages: node scripts/smoke-samples.mjs <screenshot dir>  (BASE defaults to the dev server)
import { chromium } from 'playwright';
const BASE = process.env.BASE ?? 'http://localhost:4393';
const out = process.argv[2] ?? '.';
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
const errors = [];
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
page.on('pageerror', (e) => errors.push(String(e)));
const res = {};
const ok = (name, cond, detail) => { res[name] = cond ? 'OK' : `FAIL ${JSON.stringify(detail)}`; };
const dismissIntro = () => page.evaluate(() => document.querySelector('[data-intro-close]')?.click());
const ctrl = (fn, arg) => page.evaluate(fn, arg);

// --- circle (ja)
await page.goto(`${BASE}/maplibre/circle/ja`);
await page.evaluate(() => document.getElementById('map').loaded);
await page.waitForTimeout(1500); await dismissIntro();
const c = await ctrl(() => {
  const m = document.getElementById('map');
  const s = (id) => document.getElementById(id).state;
  return { circle: m.controller.hasCircle(s('circle')), line: m.controller.hasPolyline(s('circle-radius-line')),
    markers: m.controller.hasMarker(s('edge_marker')), label: document.getElementById('circle-radius-label').textContent,
    title: document.title, zoom: m.state.cameraPosition.zoom };
});
ok('circle: overlays', c.circle && c.line && c.markers, c);
ok('circle: radius label', /^\d+ m$/.test(c.label), c.label);
ok('circle: ja title', c.title.includes('円') && c.title.includes('Astro SDK'), c.title);
await page.evaluate(() => { const i = document.querySelector('#fill-opacity input'); i.value = '0.8'; i.dispatchEvent(new Event('input')); });
const fill = await ctrl(() => document.getElementById('circle').state.fillColor);
ok('circle: slider', fill === 'rgba(0, 0, 255, 0.8)', fill);
await page.screenshot({ path: `${out}/circle.png` });

// --- navigate to fly-to via the sidebar (ClientRouter): same map element
const mapBefore = await page.evaluateHandle(() => document.getElementById('map'));
await page.click('.desktop-sidebar a[href="/maplibre/fly-to/ja"]');
await page.waitForFunction(() => location.pathname === '/maplibre/fly-to/ja');
await page.waitForTimeout(2500); await dismissIntro();
const f = await ctrl((before) => {
  const m = document.getElementById('map');
  return { same: before === m, circleGone: !document.getElementById('circle'),
    markers: [...document.getElementById('fly-to-cities').states].length,
    routes: [...document.getElementById('fly-to-routes').states].every((p) => m.controller.hasPolyline(p)),
    zoom: m.state.cameraPosition.zoom, lat: m.state.cameraPosition.position.latitude };
}, mapBefore);
ok('nav: map persisted', f.same, f);
ok('fly-to: initial camera', Math.abs(f.zoom - 3) < 0.1 && Math.abs(f.lat - 35) < 0.5, f);
ok('fly-to: markers + routes', f.markers === 5 && f.routes, f);
const circleStateGone = await ctrl(() => document.getElementById('map').controller.hasCircle !== undefined
  && ![...(window.__dummy ?? [])].length);
await page.click('[data-fly-to="london"]');
await page.waitForTimeout(2500);
const london = await ctrl(() => { const p = document.getElementById('map').state.cameraPosition; return { lat: p.position.latitude, zoom: p.zoom }; });
ok('fly-to: button flies', Math.abs(london.lat - 51.5) < 0.1 && Math.abs(london.zoom - 13) < 0.2, london);
await page.click('#fly-to-geodesic');
const geo = await ctrl(() => [...document.getElementById('fly-to-routes').states].every((p) => p.geodesic));
ok('fly-to: geodesic toggle', geo, geo);
await page.screenshot({ path: `${out}/fly-to.png` });

// --- store map: click a store -> bubble, map click closes
await page.click('.desktop-sidebar a[href="/maplibre/map/ja"]');
await page.waitForFunction(() => location.pathname === '/maplibre/map/ja');
await page.waitForTimeout(3000); await dismissIntro();
const target = await ctrl(() => {
  const m = document.getElementById('map');
  const states = [...document.getElementById('stores').states];
  const s = states[0];
  const p = m.controller.holder.toScreenOffset(s.position);
  const r = m.getBoundingClientRect();
  return { n: states.length, x: r.left + p.x, y: r.top + p.y, loadingHidden: document.getElementById('stores-loading').hidden };
});
ok('store: markers', target.n > 10, target);
await page.mouse.click(target.x, target.y - 20);
await page.waitForTimeout(800);
const bubble = await ctrl(() => {
  const b = document.getElementById('store-bubble');
  const r = b.getBoundingClientRect();
  return { visible: getComputedStyle(b).visibility, name: b.querySelector('[data-store-name]').textContent, bottom: r.bottom, cx: r.left + r.width / 2 };
});
ok('store: bubble on click', bubble.visible === 'visible' && bubble.name.length > 0 && Math.abs(bubble.cx - target.x) < 2, { bubble, target });
await page.screenshot({ path: `${out}/store.png` });
await page.mouse.click(400, 700);
await page.waitForTimeout(500);
const closed = await ctrl(() => getComputedStyle(document.getElementById('store-bubble')).visibility);
ok('store: map click closes', closed === 'hidden', closed);

// --- language switch keeps the map
await page.selectOption('[data-testid="language-select"]', { label: 'English' });
await page.waitForFunction(() => location.pathname === '/maplibre/map/en');
await page.waitForTimeout(1000);
ok('language switch', await ctrl(() => document.documentElement.lang === 'en' && document.title.startsWith('Store Map')), await ctrl(() => document.title));
res.errors = errors;
console.log(JSON.stringify(res, null, 2));
await browser.close();
