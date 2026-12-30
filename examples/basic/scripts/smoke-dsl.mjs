// The ```mapconductor maps of /dev/dsl (MAP_DSL.md).
// Run against a running `astro preview`: BASE=http://localhost:4392 node scripts/smoke-dsl.mjs <screenshot dir>
import { chromium } from 'playwright';
const BASE = process.env.BASE ?? 'http://localhost:4392';
const out = process.argv[2] ?? '.';
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: { width: 1000, height: 1400 } });
const errors = [];
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
page.on('pageerror', (e) => errors.push(String(e)));
const res = {};
const ok = (name, cond, detail) => { res[name] = cond ? 'OK' : `FAIL ${JSON.stringify(detail)}`; };

await page.goto(`${BASE}/dev/dsl`);
await page.waitForFunction(() => document.getElementById('castle-map')?.loaded);
await page.evaluate(() => document.getElementById('castle-map').loaded);
await page.waitForTimeout(2500);

const castle = () => page.evaluate(() => {
  const map = document.getElementById('castle-map');
  const c = map.controller;
  const marker = document.getElementById('castle').state;
  const bubble = map.querySelector('mc-info-bubble');
  return {
    marker: c.hasMarker(marker),
    label: marker.icon?.label,
    circles: [...map.querySelectorAll('mc-circle')].map((e) => c.hasCircle(e.state)),
    design: map.state.mapDesignType.id,
    zoom: Math.round(map.state.cameraPosition.zoom),
    bubble: bubble ? {
      marker: JSON.parse(bubble.getAttribute('params')).marker,
      visible: getComputedStyle(bubble).visibility,
      heading: bubble.querySelector('h2')?.textContent,
      allowed: ['b', 'br', 'kbd', 'ruby', 'details', 'summary'].filter((t) => bubble.querySelector(t)),
      // (not the bubble's own wrapper, nor the heading ids of the Markdown)
      unsafe: [...bubble.querySelectorAll('.mc-info-bubble *:not(h1, h2, h3, h4, h5, h6)')].flatMap((e) => [...e.attributes].map((a) => a.name))
        .filter((n) => n.startsWith('on') || n === 'style' || n === 'class' || n === 'id')
        .concat(bubble.querySelector('script') ? ['script'] : [])
        .concat([...bubble.querySelectorAll('a')].some((a) => /^javascript:/i.test(a.getAttribute('href') ?? '')) ? ['javascript:'] : []),
      inside: bubble.querySelector('details')?.closest('mc-info-bubble') === bubble && !!bubble.querySelector('.mc-info-bubble a[href^="https"]'),
      images: [...bubble.querySelectorAll('img')].map((i) => `${i.getAttribute('src')} ${i.width}`),
      image: bubble.querySelector('img:last-of-type')?.getAttribute('src'),
      links: [...bubble.querySelectorAll('a[href]')].map((a) => a.textContent),
    } : null,
  };
});
const screenOf = (id) => page.evaluate((id) => {
  const map = document.getElementById('castle-map');
  const p = map.controller.holder.toScreenOffset(document.getElementById(id).state.position);
  const r = map.getBoundingClientRect();
  return { x: r.left + p.x, y: r.top + p.y };
}, id);

const before = await castle();
ok('map, marker and circle from the block', before.marker && before.label === '城' && before.circles.join() === 'true', before);
ok('design and camera are the initial values', before.design === 'osm-bright-ja' && before.zoom === 15, before);
ok('no bubble before a click', before.bubble === null, before.bubble);

// Click the marker (just above its point, on the pin): onClick { marker -> selectedMarker = marker }.
const at = await screenOf('castle');
await page.mouse.click(at.x, at.y - 15);
await page.waitForTimeout(800);
const shown = await castle();
const b = shown.bubble;
ok('the click shows the bubble on the marker', b?.marker === 'castle' && b.visible === 'visible', b);
ok('the bubble is the Markdown', b?.heading === '松本城' && b.links.join() === '公式サイト', b);
ok('HTML GitHub shows is drawn', b?.allowed.length === 6, b?.allowed);
ok('other HTML, attributes and URLs are dropped', b?.unsafe.length === 0, b?.unsafe);
ok('stray end tags do not leave the bubble', b?.inside === true, b);
ok('relative images (Markdown and <img>) are resolved from the document (and optimized)',
  b?.images.length === 2 && b.images.every((i) => /^\/_astro\/duck\..+\.webp /.test(i)) && b.images.map((i) => i.split(' ')[1]).join() === '32,128', b?.images);
await page.screenshot({ path: `${out}/dsl-bubble.png`, clip: { x: 0, y: 0, width: 1000, height: 700 } });

// Clicking the map elsewhere: onMapClick { selectedMarker = null }.
await page.mouse.click(at.x + 200, at.y + 120);
await page.waitForTimeout(800);
const hidden = await castle();
ok('a map click hides the bubble (the element leaves)', hidden.bubble === null, hidden.bubble);
ok('the camera stays where it is', hidden.zoom === 15, hidden.zoom);

// Clicking it again brings the bubble back.
await page.mouse.click(at.x, at.y - 15);
await page.waitForTimeout(800);
ok('a second click shows it again', (await castle()).bubble?.marker === 'castle');

// The static map: no interpreter, all from the build.
const stat = await page.evaluate(async () => {
  const map = document.querySelector('mc-maplibre-map-view-2d');
  await map.loaded;
  await new Promise((r) => setTimeout(r, 2500));
  const c = map.controller;
  const bubble = map.querySelector('mc-info-bubble');
  return {
    marker: c.hasMarker(document.getElementById('tokyo').state),
    polyline: c.hasPolyline(map.querySelector('mc-polyline').state),
    raster: c.hasRasterLayer(map.querySelector('mc-raster-layer').state),
    bubble: bubble && getComputedStyle(bubble).visibility,
    bubbleText: bubble?.textContent.trim(),
    attribution: map.querySelector('.mc-map-attribution')?.innerHTML ?? null,
    script: !!document.querySelector(`script[data-mc-dsl-for="${map.id}"]`),
  };
});
ok('static map: marker, polyline and raster layer', stat.marker && stat.polyline && stat.raster, stat);
ok('static map: the bubble is shown from the start', stat.bubble === 'visible' && stat.bubbleText === '東京駅', stat);
ok('static map: the attribution is the Markdown link', /<a href="https:\/\/maps\.gsi\.go\.jp\/development\/ichiran\.html"[^>]*>国土地理院<\/a>/.test(stat.attribution ?? ''), stat.attribution);
ok('static map: no syntax tree shipped', stat.script === false, stat);
await page.locator('mc-maplibre-map-view-2d').screenshot({ path: `${out}/dsl-static.png` });

// An extension package's element (astro-geojson's dsl entry) with a file next to the document.
await page.goto(`${BASE}/dev/dsl-geojson`);
await page.waitForFunction(() => document.getElementById('geojson-map')?.loaded);
await page.evaluate(() => document.getElementById('geojson-map').loaded);
await page.waitForFunction(() => document.getElementById('dubai')?.features?.length > 0, null, { timeout: 10000 }).catch(() => {});
await page.waitForTimeout(2500);
const layer = () => page.evaluate(() => {
  const el = document.getElementById('dubai');
  const map = document.getElementById('geojson-map');
  return {
    source: JSON.parse(el.getAttribute('params')).source,
    features: el.features.length,
    opacity: el.state.opacity,
    fill: el.state.fillColor,
    rasters: map.controller.holder ? [...map.querySelectorAll('mc-geojson-layer')].length : 0,
    tiles: performance.getEntriesByType('resource').filter((r) => r.name.includes('/__tiles/')).length,
  };
});
const g = await layer();
ok('extension: GeoJSONLayer from the package\'s dsl entry, the file served next to the document',
  /^\/_mapconductor\/[0-9a-f]+\/dubai\.geojson$/.test(g.source) && g.features === 1, g);
ok('extension: colors as Android Int (0xAARRGGBB) and tiles drawn', g.fill === 0x7f3bb2d0 && g.tiles > 0, g);
await page.screenshot({ path: `${out}/dsl-geojson.png`, clip: { x: 0, y: 0, width: 1000, height: 700 } });
const toggleAt = await page.evaluate(() => {
  const map = document.getElementById('geojson-map');
  const p = map.controller.holder.toScreenOffset(document.getElementById('toggle').state.position);
  const r = map.getBoundingClientRect();
  return { x: r.left + p.x, y: r.top + p.y };
});
await page.mouse.click(toggleAt.x, toggleAt.y - 15);
await page.waitForTimeout(1500);
const g2 = await layer();
ok('extension: a var change replaces the element (it reads its params once)', g2.opacity === 0.3 && g2.features === 1, g2);
await page.screenshot({ path: `${out}/dsl-geojson-faded.png`, clip: { x: 0, y: 0, width: 1000, height: 700 } });

// GeoJSONLayer { onClick { feature, position -> … } }: the interpreter hit-tests map clicks.
const geoAt = (lat, lng) => page.evaluate(([lat, lng]) => {
  const map = document.getElementById('geojson-map');
  const p = map.controller.holder.toScreenOffset({ latitude: lat, longitude: lng, altitude: 0 });
  const r = map.getBoundingClientRect();
  return { x: r.left + p.x, y: r.top + p.y };
}, [lat, lng]);
const clicked = () => page.evaluate(() => {
  const map = document.getElementById('geojson-map');
  const bubble = map.querySelector('mc-info-bubble');
  return {
    bubble: bubble ? { visible: getComputedStyle(bubble).visibility, text: bubble.textContent.trim().slice(0, 20), position: JSON.parse(bubble.getAttribute('params')).position } : null,
    circle: !!map.querySelector('mc-circle'),
  };
});
const inside = await geoAt(25.249, 55.304);
await page.mouse.click(inside.x, inside.y);
await page.waitForTimeout(1000);
const hit = await clicked();
ok('feature onClick: a click on the polygon shows the bubble where it was clicked',
  hit.bubble?.visible === 'visible' && hit.bubble.text.startsWith('GeoJSON のポリゴン') && Math.abs(hit.bubble.position.latitude - 25.249) < 0.001, hit);
ok('feature onClick: feature.properties.name is read', hit.circle === true, hit);
await page.screenshot({ path: `${out}/dsl-geojson-click.png`, clip: { x: 0, y: 0, width: 1000, height: 700 } });
// (The bubble stands above the clicked point, over the hole: close it first.)
const outside = await geoAt(25.275, 55.33);
await page.mouse.click(outside.x, outside.y);
await page.waitForTimeout(1000);
const off = await clicked();
const hole = await geoAt(25.2535, 55.3012);
await page.mouse.click(hole.x, hole.y);
await page.waitForTimeout(1000);
const inHole = await clicked();
ok('feature onClick: a click in a hole is not a click on the polygon', inHole.bubble === null && inHole.circle === false, inHole);
ok('feature onClick: a click off the polygon is a map click (the bubble goes)', off.bubble === null && off.circle === false, off);

ok('no console errors', errors.length === 0, errors);
console.log(JSON.stringify(res, null, 2));
await browser.close();
process.exit(Object.values(res).every((v) => v === 'OK') ? 0 : 1);
