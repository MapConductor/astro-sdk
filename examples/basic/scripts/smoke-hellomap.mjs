// Hello Map: node scripts/smoke-hellomap.mjs <screenshot dir>  (BASE defaults to the dev server)
import { chromium } from 'playwright';
const BASE = process.env.BASE ?? 'http://localhost:4393';
const out = process.argv[2] ?? '.';
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: { width: 1280, height: 1000 } });
await page.routeWebSocket(/.*/, () => {}); // keep HMR reloads out of the run
const errors = [];
page.on('console', (m) => { if (m.type() === 'error' && !m.text().includes('404')) errors.push(m.text()); });
page.on('pageerror', (e) => errors.push(String(e)));
const res = {};
const ok = (name, cond, detail) => { res[name] = cond ? 'OK' : `FAIL ${JSON.stringify(detail)}`; };

async function clickMarkerAndCheck(label) {
  await page.evaluate(() => document.getElementById('map').loaded);
  await page.waitForTimeout(1500);
  await page.evaluate(() => document.getElementById('map').scrollIntoView({ block: 'center' }));
  const p = await page.evaluate(() => {
    const m = document.getElementById('map');
    const s = document.getElementById('hello').state;
    const o = m.controller.holder.toScreenOffset(s.position);
    const r = m.getBoundingClientRect();
    return { x: r.left + o.x, y: r.top + o.y };
  });
  const before = await page.evaluate(() => getComputedStyle(document.getElementById('hello-bubble')).visibility);
  await page.mouse.click(p.x, p.y - 15);
  await page.waitForTimeout(600);
  const after = await page.evaluate(() => {
    const b = document.getElementById('hello-bubble'); const r = b.getBoundingClientRect();
    return { v: getComputedStyle(b).visibility, cx: r.left + r.width / 2, text: b.textContent.trim() };
  });
  ok(`${label}: bubble hidden at first`, before === 'hidden', before);
  ok(`${label}: marker click shows bubble`, after.v === 'visible' && Math.abs(after.cx - p.x) < 2 && after.text === 'Hello, MapConductor', { after, p });
  await page.mouse.click(p.x + 150, p.y + 80);
  await page.waitForTimeout(500);
  const closed = await page.evaluate(() => getComputedStyle(document.getElementById('hello-bubble')).visibility);
  ok(`${label}: map click hides bubble`, closed === 'hidden', closed);
}

// The tutorial page.
await page.goto(`${BASE}/hello-map/ja`);
ok('ja: steps', await page.evaluate(() => document.querySelectorAll('.hello-map-tutorial section').length === 6 && document.querySelectorAll('pre.hello-map-code').length === 6), null);
ok('ja: Astro text', await page.evaluate(() => document.body.textContent.includes('ステップ 1: Astro プロジェクトを作る')), null);
ok('ja: highlighted', await page.evaluate(() => document.querySelectorAll('pre.hello-map-code .token.keyword').length > 5), null);
ok('sidebar: no TODO on Hello Map', await page.evaluate(() => !document.querySelector('.desktop-sidebar a[href="/hello-map/ja"] .sidebar-badge')), null);
await clickMarkerAndCheck('tutorial ja');
await page.screenshot({ path: `${out}/hello-map-ja.png`, fullPage: false });

// Leave for a sample page and come back (ClientRouter): the demo must work again.
await page.click('.desktop-sidebar a[href="/maplibre/circle/ja"]');
await page.waitForFunction(() => location.pathname === '/maplibre/circle/ja');
// A new map (Hello Map's demo map is its own, not the shared one): wait for it to load.
await page.evaluate(() => document.getElementById('map').loaded);
await page.waitForTimeout(500);
ok('circle after hello-map', await page.evaluate(() => document.getElementById('map').controller?.hasCircle(document.getElementById('circle').state)), null);
await page.click('.desktop-sidebar a[href="/hello-map/ja"]');
await page.waitForFunction(() => location.pathname === '/hello-map/ja');
await clickMarkerAndCheck('tutorial revisit');

// English.
await page.goto(`${BASE}/hello-map/en`);
ok('en: text', await page.evaluate(() => document.body.textContent.includes('Step 1: Create an Astro project')), null);
await clickMarkerAndCheck('tutorial en');

// The finished app (STEP5_CODE) as a plain page, copied verbatim.
await page.goto(`${BASE}/dev/hello-step5`);
await clickMarkerAndCheck('step 5 code verbatim');
await page.screenshot({ path: `${out}/hello-step5.png` });

// Redirect.
await page.goto(`${BASE}/`);
await page.waitForTimeout(500);
ok('/ redirects to hello-map', page.url().endsWith('/hello-map/en'), page.url());

res.errors = errors;
console.log(JSON.stringify(res, null, 2));
await browser.close();
