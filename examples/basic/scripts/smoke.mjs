// Run against a running `astro preview --port 4392`: node scripts/smoke.mjs <screenshot dir>
import { chromium } from 'playwright';
const BASE = process.env.BASE ?? 'http://localhost:4392';
const out = process.argv[2] ?? '.';
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: { width: 1000, height: 800 } });
const errors = [];
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
page.on('pageerror', (e) => errors.push(String(e)));
const res = {};
const ok = (name, cond, detail) => { res[name] = cond ? 'OK' : `FAIL ${JSON.stringify(detail)}`; };

const geom = (markerId) => page.evaluate((id) => {
  const mapEl = document.getElementById('map');
  const m = document.getElementById(id).state;
  const p = mapEl.controller.holder.toScreenOffset(m.position);
  const b = [...document.querySelectorAll('mc-info-bubble')].find((e) => JSON.parse(e.getAttribute('params')).marker === id);
  const r = b.getBoundingClientRect(), mr = mapEl.getBoundingClientRect();
  return { marker: p, tail: { x: r.left - mr.left + r.width / 2, y: r.bottom - mr.top }, visible: getComputedStyle(b).visibility };
}, markerId);
const off = (g) => ({ dx: +(g.tail.x - g.marker.x).toFixed(1), dy: +(g.tail.y - g.marker.y).toFixed(1) });

// ---- index: every overlay from markup
await page.goto(`${BASE}/dev/overlays`);
await page.evaluate(() => document.getElementById('map').loaded);
await page.waitForTimeout(2500);
const has = await page.evaluate(() => {
  const c = document.getElementById('map').controller;
  const s = (id) => document.getElementById(id).state;
  return {
    markers: ['castle', 'nawate', 'drop'].map((id) => c.hasMarker(s(id))),
    circle: c.hasCircle(s('circle')), polyline: c.hasPolyline(s('route')),
    polygon: c.hasPolygon(s('area')), rectangle: c.hasPolygon(s('rect').polygon),
    raster: c.hasRasterLayer(s('gsi')),
    icon: s('nawate').icon?.label, iconColor: s('nawate').icon?.fillColor,
    design: document.getElementById('map').state.mapDesignType.id,
    attribution: document.querySelector('#map .mc-map-attribution')?.textContent ?? null,
    holes: s('area').holes.length,
  };
});
ok('overlays', has.markers.every(Boolean) && has.circle && has.polyline && has.polygon && has.rectangle && has.raster, has);
ok('icon from frontmatter', has.icon === '縄' && has.iconColor?.toLowerCase() === '#1e88e5', has);
ok('design from frontmatter', has.design === 'osm-bright-ja', has.design);
ok('attribution overlay', (has.attribution ?? '').includes('地理院タイル'), has.attribution);
const g0 = await geom('castle');
ok('bubble on marker', g0.visible === 'visible' && Math.abs(off(g0).dx) < 0.5, off(g0));
const nawateBg = await page.evaluate(() => {
  const b = [...document.querySelectorAll('mc-info-bubble .mc-info-bubble')][1];
  return getComputedStyle(b).backgroundColor;
});
ok('bubble style props', nawateBg === 'rgb(255, 251, 230)', nawateBg);
await page.screenshot({ path: `${out}/index.png` });

// camera follow during drag
const before = off(await geom('castle'));
await page.mouse.move(700, 500); await page.mouse.down();
for (let i = 1; i <= 10; i++) await page.mouse.move(700 - i * 15, 500 - i * 10);
const during = off(await geom('castle'));
await page.mouse.up(); await page.waitForTimeout(800);
const after = off(await geom('castle'));
ok('bubble follows camera', Math.abs(during.dx - before.dx) < 0.5 && Math.abs(during.dy - before.dy) < 0.5 && Math.abs(after.dy - before.dy) < 0.5, { before, during, after });

// page-script grammar: onClick moves the marker
const mr = await page.evaluate(() => { const r = document.getElementById('map').getBoundingClientRect(); return { x: r.left, y: r.top }; });
const g = await geom('castle');
await page.mouse.click(mr.x + g.marker.x, mr.y + g.marker.y - 15);
await page.waitForTimeout(800);
const lat = await page.evaluate(() => document.getElementById('castle').state.position.latitude);
ok('onClick from script', lat === 36.24 && (await page.textContent('#log')).includes('castle clicked'), { lat, log: await page.textContent('#log') });
ok('bubble follows moved marker', Math.abs(off(await geom('castle')).dx) < 0.5, off(await geom('castle')));

// params change = prop change, element removal = overlay removal
await page.evaluate(() => {
  const el = document.getElementById('circle');
  const p = JSON.parse(el.getAttribute('params'));
  el.setAttribute('params', JSON.stringify({ ...p, radiusMeters: 300 }));
});
await page.waitForTimeout(300);
const radius = await page.evaluate(() => document.getElementById('circle').state.radiusMeters);
ok('params change syncs state', radius === 300, radius);
const removed = await page.evaluate(async () => {
  const el = document.getElementById('route'); const s = el.state; el.remove();
  await new Promise((r) => setTimeout(r, 200));
  return !document.getElementById('map').controller.hasPolyline(s);
});
ok('element removal', removed, removed);

// ---- ClientRouter persist
await page.goto(`${BASE}/dev/persist-a`);
await page.evaluate(() => document.getElementById('map').loaded);
await page.waitForTimeout(800);
const elA = await page.evaluateHandle(() => document.getElementById('map'));
await page.click('#to-b');
await page.waitForFunction(() => document.getElementById('title')?.textContent === 'Page B');
await page.waitForTimeout(1000);
const pb = await page.evaluate((a) => ({
  same: a === document.getElementById('map'), count: window.__mcCount.mounted,
  onlyB: document.getElementById('map').controller.hasMarker(document.getElementById('only-b').state),
}), elA);
const onlyB = await page.evaluateHandle(() => document.getElementById('only-b').state);
await page.click('#to-a');
await page.waitForFunction(() => document.getElementById('title')?.textContent === 'Page A');
await page.waitForTimeout(800);
const pa = await page.evaluate((m) => ({ count: window.__mcCount.mounted, onlyBGone: !document.getElementById('map').controller.hasMarker(m) }), onlyB);
ok('persist keeps one map', pb.same && pb.count === 1 && pa.count === 1, { pb, pa });
ok('page-own marker on persisted map', pb.onlyB && pa.onlyBGone, { pb, pa });

// ---- bulk
await page.goto(`${BASE}/dev/bulk`);
await page.evaluate(() => document.getElementById('map').loaded);
await page.waitForTimeout(2000);
const t100k = await page.evaluate(() => window.addClient(100000));
await page.waitForTimeout(3000);
const counts = await page.evaluate(() => document.getElementById('map').controller.holder ? [...document.querySelectorAll('mc-markers')].length : 0);
res.bulk = { load: await page.textContent('#log'), client100kMs: +t100k.toFixed(0), elements: counts };
await page.screenshot({ path: `${out}/bulk.png` });

res.errors = errors;
console.log(JSON.stringify(res, null, 2));
await browser.close();
