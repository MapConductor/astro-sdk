// Every sample page (src/content/samples/<page>/ja.md): its maps load without a
// console error, and what each page shows or does on a click.
// Run against a running `astro preview`: BASE=http://localhost:4392 node scripts/smoke-samples.mjs <screenshot dir>
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { chromium } from 'playwright';

const BASE = process.env.BASE ?? 'http://localhost:4392';
const out = process.argv[2] ?? '.';
const PAGES = readdirSync(new URL('../src/content/samples/', import.meta.url)).filter((d) => !d.startsWith('.'));

const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const res = {};
const ok = (name, cond, detail) => { res[name] = cond ? 'OK' : `FAIL ${JSON.stringify(detail)}`; };

async function open(path) {
  const page = await browser.newPage({ viewport: { width: 1200, height: 1000 } });
  const errors = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto(`${BASE}${path}`);
  // Every map of the page (a map view element is the one with a controller once loaded).
  await page.waitForFunction(() => {
    const maps = [...document.querySelectorAll('.mapconductor-map > [data-mc-map]')];
    return maps.length > 0 && maps.every((m) => m.controller);
  }, null, { timeout: 30000 }).catch(() => {});
  // A map that cannot load (ArcGIS without PUBLIC_ARCGIS_API_KEY) fails its checks instead of stopping the run.
  await page.evaluate(() => Promise.race([
    Promise.all([...document.querySelectorAll('.mapconductor-map > [data-mc-map]')].map((m) => m.loaded?.then(() => true))),
    new Promise((resolve) => setTimeout(resolve, 30000)),
  ]));
  await page.waitForTimeout(2500);
  return { page, errors };
}

/** Screen point of a coordinate on the page's map `id` (or the first). */
const screenOf = (page, lat, lng, id) => page.evaluate(([lat, lng, id]) => {
  const map = id ? document.getElementById(id) : document.querySelector('.mapconductor-map > [data-mc-map]');
  const p = map.controller.holder.toScreenOffset({ latitude: lat, longitude: lng, altitude: 0 });
  const r = map.getBoundingClientRect();
  return { x: r.left + p.x, y: r.top + p.y };
}, [lat, lng, id ?? null]);

const click = async (page, lat, lng, id, dy = 0) => {
  const at = await screenOf(page, lat, lng, id);
  await page.mouse.click(at.x, at.y + dy);
  await page.waitForTimeout(1000);
};

const bubbles = (page) => page.evaluate(() =>
  [...document.querySelectorAll('mc-info-bubble')]
    .filter((b) => getComputedStyle(b).visibility === 'visible')
    .map((b) => b.textContent.trim().replace(/\s+/g, ' ').slice(0, 30)));

// Every page: loads, no errors.
const PROVIDER_PAGE = /^(googlemaps|mapkit|azuremaps|longdo)-map$/;
/** Errors of a provider refusing this origin for its key. */
const KEY_ORIGIN_ERRORS = [
  /RefererNotAllowedMapError/,
  /\[MapKit\] Initialization failed because the authorization token is invalid\. Origin does not match/,
  /status of 401/,
  /atlas\.microsoft\.com.*blocked by CORS policy/,
  /^Failed to load resource: net::ERR_FAILED$/,
  /^TypeError: Failed to fetch/,
  /Longdo Map API Key Error|window\.longdo is undefined/,
];

for (const id of PAGES) {
  const { page, errors } = await open(`/ja/${id}/`);
  const maps = await page.evaluate(() => [...document.querySelectorAll('.mapconductor-map > [data-mc-map]')].map((m) => !!m.controller));
  ok(`${id}: maps load`, maps.length > 0 && maps.every(Boolean), maps);
  const code = await page.evaluate(() => [...document.querySelectorAll('.mapconductor-map')].map((m) => {
    const pre = m.nextElementSibling;
    return pre?.localName === 'pre' && /^`{3,}mapconductor\n/.test(pre.textContent) && !pre.textContent.includes('show-code');
  }));
  ok(`${id}: each map shows its code below it`, code.length > 0 && code.every(Boolean), code);
  await page.screenshot({ path: `${out}/sample-${id}.png`, fullPage: false });
  // A provider whose key is bound to other origins refuses this one (the site's .env keys:
  // Google and MapKit to the demo domain, Azure and Longdo to their own lists). Not the page's fault.
  const real = PROVIDER_PAGE.test(id) ? errors.filter((e) => !KEY_ORIGIN_ERRORS.some((re) => re.test(e))) : errors;
  ok(`${id}: no console errors`, real.length === 0, real);
  await page.close();
}

// The index lists every page.
{
  const { page } = await open('/ja/');
  const links = await page.evaluate(() => document.querySelectorAll('.sample-list dt a').length);
  ok('index: every sample listed', links === PAGES.length, { links, pages: PAGES.length });
  await page.close();
}

// hello-map: step 3's bubble on a marker click.
{
  const { page } = await open('/ja/hello-map/');
  const third = await page.evaluate(() => document.querySelectorAll('.mapconductor-map > [data-mc-map]')[2].id);
  await page.evaluate((id) => document.getElementById(id).scrollIntoView(), third);
  await page.waitForTimeout(800);
  await click(page, 35.6812, 139.7671, third, -15);
  ok('hello-map: the marker opens its bubble', (await bubbles(page)).some((t) => t.startsWith('東京駅')), await bubbles(page));
  await page.close();
}

// Bubbles open at first; a map click closes them.
{
  const { page } = await open('/ja/info-bubble-multiple/');
  const first = await bubbles(page);
  // The bubbles stack as their markers: Coit Tower's marker (further south) is in front of
  // Pier 39's, so where their bubbles overlap Coit Tower's is on top, though Pier 39 is written last.
  const stack = await page.evaluate(() => {
    const box = (name) => [...document.querySelectorAll('mc-info-bubble')].find((b) => b.textContent.includes(name)).getBoundingClientRect();
    const [p, t] = [box('Pier 39'), box('Coit Tower')];
    const x = Math.max(p.left, t.left) + 5;
    const y = Math.max(p.top, t.top) + 5;
    const overlap = x < Math.min(p.right, t.right) && y < Math.min(p.bottom, t.bottom);
    return { overlap, top: document.elementFromPoint(x, y)?.closest('mc-info-bubble')?.textContent.trim() };
  });
  ok('info-bubble-multiple: the bubbles stack as their markers (Coit Tower over Pier 39)', stack.overlap && stack.top === 'Coit Tower', stack);
  await click(page, 37.75, -122.45);
  ok('info-bubble-multiple: three open at first, a map click closes all', first.length === 3 && (await bubbles(page)).length === 0, first);
  await page.close();
}

// Polyline click: the marker where it was clicked, in the line's colour.
{
  const { page } = await open('/ja/polyline-click/');
  const fill = () => page.evaluate(() => document.getElementById('clicked')?.state.icon?.fillColor ?? null);
  // At HND, where both lines start (the globe bends the straight line on screen).
  const at = await screenOf(page, 35.5494, 139.7798);
  await page.mouse.click(at.x, at.y);
  await page.waitForTimeout(1000);
  ok('polyline-click: a marker where the line was clicked', (await fill()) !== null, await fill());
  await page.close();
}

// Image icons: the image files are served and drawn; a click swaps the icon (a var).
{
  const { page } = await open('/ja/marker-image-icon/');
  const icon = () => page.evaluate(() => {
    const i = document.getElementById('station')?.state.icon;
    return i ? { url: i.imageUrl, size: i.iconSize, anchor: i.anchor } : null;
  });
  const served = await page.evaluate(() => Promise.all([...document.querySelectorAll('[data-mc-map]')].flatMap(() =>
    ['pin-red', 'pin-blue', 'pin-green'].map(async (n) => {
      const url = [...performance.getEntriesByType('resource')].map((e) => e.name).find((u) => u.includes(`/${n}.png`));
      return url ? (await fetch(url)).headers.get('content-type') : null;
    }))));
  ok('marker-image-icon: the three images are served as PNG', served.length >= 3 && served.every((t) => t === 'image/png'), served);
  const before = await icon();
  ok('marker-image-icon: the marker has ImageIcon("./pin-red.png") at 48 with its anchor', /\/_mapconductor\/[0-9a-f]+\/pin-red\.png$/.test(before?.url ?? '') && before.size === 48, before);
  await click(page, 35.6812, 139.7671, undefined, -24);
  const after = await icon();
  ok('marker-image-icon: a click swaps it for the blue one', /pin-blue\.png$/.test(after?.url ?? ''), after);
  await page.screenshot({ path: `${out}/marker-image-icon-clicked.png` });
  await page.close();
}

// ArcGIS (needs PUBLIC_ARCGIS_API_KEY in .env): both views draw the map; the 2D marker opens its bubble.
{
  const { page } = await open('/ja/arcgis-map/');
  const ids = await page.evaluate(() => [...document.querySelectorAll('.mapconductor-map > [data-mc-map]')].map((m) => m.id));
  const views = await page.evaluate((ids) => ids.map((id) => {
    const view = document.getElementById(id).controller?.holder.map;
    const root = document.getElementById(id).querySelector('.esri-view-root');
    return { type: view?.type ?? null, ready: !!view?.ready, width: root ? Math.round(root.getBoundingClientRect().width) : 0 };
  }), ids);
  ok('arcgis-map: a 3D and a 2D view, ready, drawn across the map', views.length === 2 && views[0].type === '3d' && views[1].type === '2d' &&
    views.every((v) => v.ready && v.width > 100), views);
  await page.evaluate((id) => document.getElementById(id).scrollIntoView({ block: 'center' }), ids[1]);
  // Click once the 2D view has settled (under load it may still be drawing).
  await page.waitForFunction((id) => {
    const view = document.getElementById(id).controller?.holder.map;
    return view?.ready && view.stationary && !view.updating;
  }, ids[1], { timeout: 20000 }).catch(() => {});
  await page.waitForTimeout(1000);
  await click(page, 35.6812, 139.7671, ids[1], -15);
  const b = await bubbles(page);
  ok('arcgis-map: the 2D marker opens its bubble', b.length === 1 && b[0].startsWith('東京駅'), b);
  await page.screenshot({ path: `${out}/arcgis-map-clicked.png` });
  await page.close();
}

// ResetButton: after a marker click (bubble), a marker moved and the camera moved, the button puts all back.
{
  const { page } = await open('/ja/reset-button/');
  await click(page, 35.6812, 139.7671, undefined, -15);
  const opened = await bubbles(page);
  // Drag the marker as a reader does, then move the camera.
  const from = await screenOf(page, 35.6812, 139.7671);
  await page.mouse.move(from.x, from.y - 15);
  await page.mouse.down();
  for (let i = 1; i <= 10; i++) await page.mouse.move(from.x + 12 * i, from.y - 15 + 6 * i);
  await page.mouse.up();
  await page.waitForTimeout(800);
  const dragged = await page.evaluate(() => {
    const p = document.getElementById('station').state.position;
    return [p.latitude, p.longitude];
  });
  await page.evaluate(() => {
    const map = document.querySelector('.mapconductor-map > [data-mc-map]');
    const c = map.state.cameraPosition;
    return map.controller.moveCamera(c.copy({ position: { latitude: 35.69, longitude: 139.70, altitude: 0 }, zoom: 12 }));
  });
  await page.waitForTimeout(1000);
  ok('reset-button: the marker was dragged away', dragged[0] !== 35.6812 || dragged[1] !== 139.7671, dragged);
  const button = page.locator('.mc-reset-button');
  const box = await button.boundingBox();
  const mapBox = await page.locator('.mapconductor-map > [data-mc-map]').first().boundingBox();
  ok('reset-button: a round button at the map\'s right top', !!box && box.width === 32 &&
    Math.abs(mapBox.x + mapBox.width - (box.x + box.width) - 10) < 2 && Math.abs(box.y - mapBox.y - 10) < 2, { box, mapBox });
  ok('reset-button: its label is the one written', (await button.getAttribute('aria-label')) === '地図を元に戻す');
  await button.click();
  await page.waitForTimeout(1500);
  const after = await page.evaluate(() => {
    const map = document.querySelector('.mapconductor-map > [data-mc-map]');
    const c = map.state.cameraPosition;
    const p = document.getElementById('station').state.position;
    return { lat: c.position.latitude, lng: c.position.longitude, zoom: c.zoom, marker: [p.latitude, p.longitude] };
  });
  const b = await bubbles(page);
  ok('reset-button: the bubble opened, and the button closes it (the var back)', opened.length === 1 && b.length === 0, { opened, b });
  ok('reset-button: the camera and the moved marker back as written', Math.abs(after.lat - 35.6812) < 1e-4 && Math.abs(after.lng - 139.7671) < 1e-4 &&
    Math.abs(after.zoom - 15) < 0.01 && after.marker[0] === 35.6812 && after.marker[1] === 139.7671, after);
  await page.screenshot({ path: `${out}/reset-button-after.png` });
  await page.close();
}

// KML / GeoJSON: a feature click opens its bubble.
{
  const { page } = await open('/ja/kml-layer/');
  const text = () => page.evaluate(() =>
    [...document.querySelectorAll('mc-info-bubble')].filter((b) => getComputedStyle(b).visibility === 'visible')
      .map((b) => b.textContent.trim().replace(/\s+/g, ' ')));
  // The whole map in the viewport: clicks near its bottom edge must reach it.
  await page.evaluate(() => document.querySelector('.mapconductor-map').scrollIntoView({ block: 'center' }));
  await page.waitForTimeout(800);
  await click(page, 34.9986, 135.7792);
  const point = await text();
  ok('kml-layer: a point shows its name and ExtendedData in the bubble', point.length === 1 &&
    point[0].startsWith('八坂の塔（法観寺）（見どころ）') && point[0].includes('五重塔'), point);
  await click(page, 34.9938, 135.7865);
  const multi = await text();
  ok('kml-layer: the second polygon of a MultiGeometry is the same placemark', multi.length === 1 && multi[0].startsWith('清水寺（寺院（境内））'), multi);
  await click(page, 35.0015, 135.7875); // an empty spot: close the bubble, which may cover the next click
  await click(page, 34.9976, 135.7804);
  const route = await text();
  ok('kml-layer: a route (LineString) is hit too', route.length === 1 && route[0].startsWith('清水坂〜ねねの道（散策路）'), route);
  await click(page, 35.0027, 135.78215);
  const park = await text();
  ok('kml-layer: the park polygon is hit outside its hole', park.length === 1 && park[0].startsWith('円山公園'), park);
  // Close the park's bubble (it would cover the pond), then zoom in: the click
  // tolerance is in screen pixels, so the pond must be larger than it.
  await click(page, 35.0015, 135.7875);
  const closed = await text();
  await page.evaluate(() => {
    const map = document.querySelector('.mapconductor-map > [data-mc-map]');
    const c = map.state.cameraPosition;
    return map.controller.moveCamera(c.copy({ position: { latitude: 35.0036, longitude: 135.7813, altitude: 0 }, zoom: 17 }));
  });
  await page.waitForTimeout(1500);
  await click(page, 35.0036, 135.7813);
  const pond = await text();
  ok('kml-layer: an empty spot closes the bubble', closed.length === 0, closed);
  ok('kml-layer: the hole (the pond) is not the park', pond.length === 0, pond);
  await page.screenshot({ path: `${out}/kml-layer-clicked.png` });
  await page.close();
}

// Earthquakes: a point's bubble shows that quake ({{ quake.properties.mag }} …), another point changes it.
{
  const { page } = await open('/ja/geojson-earthquakes/');
  await page.waitForFunction(() => document.querySelector('mc-geojson-layer')?.features?.length > 0, null, { timeout: 10000 }).catch(() => {});
  await page.waitForTimeout(1500);
  await click(page, 51.867, 176.888);
  const first = await bubbles(page);
  await click(page, 44.026, 147.608);
  const second = await bubbles(page);
  ok('geojson-earthquakes: the bubble shows the clicked quake, and the next one',
    first.length === 1 && first[0].startsWith('マグニチュード 7.4') && second.length === 1 && second[0].startsWith('マグニチュード') && second[0] !== first[0],
    { first, second });
  await page.screenshot({ path: `${out}/earthquake-bubble.png` });
  await page.close();
}

// GeoPackage: the tile table and the feature tables of one .gpkg, read in parts (HTTP Range).
{
  const { page } = await open('/ja/geopackage/');
  const ranged = [];
  page.on('response', (r) => { if (r.url().endsWith('.gpkg')) ranged.push(r.status()); });
  // What the layer reports (a source it could not read, say).
  await page.addInitScript(() => {
    window.__diagnostics = [];
    customElements.whenDefined('mc-vector-tile-layer').then((C) => {
      const report = C.prototype.report;
      C.prototype.report = function (messages) { window.__diagnostics.push(...messages); return report.call(this, messages); };
    });
  });
  await page.reload();
  await page.waitForFunction(() => document.querySelector('mc-geopackage-raster-layer')?.state
    && document.querySelector('mc-vector-tile-layer')?.rasterStates?.length > 0, null, { timeout: 20000 }).catch(() => {});
  await page.waitForTimeout(3000);
  const g = await page.evaluate(() => {
    const raster = document.querySelector('mc-geopackage-raster-layer');
    const vector = document.querySelector('mc-vector-tile-layer');
    const map = document.querySelector('.mapconductor-map > [data-mc-map]');
    return {
      table: raster.geoPackage && { min: raster.geoPackage.minZoom, max: raster.geoPackage.maxZoom },
      onMap: raster.state ? map.controller.hasRasterLayer(raster.state) : false,
      vector: vector.rasterStates.map((s) => [s.zIndex, map.controller.hasRasterLayer(s)]),
      tiles: performance.getEntriesByType('resource').filter((r) => r.name.includes('/__tiles/')).length,
      diagnostics: window.__diagnostics.filter((m) => /geopackage|could not|failed/i.test(m)),
    };
  });
  ok('geopackage: the feature tables are read (no source errors)', g.diagnostics.length === 0, g.diagnostics);
  ok('geopackage: the tile table on the map', g.onMap && g.table?.max === 16, g);
  ok('geopackage: the feature tables drawn above it (VectorTileLayer, zIndex 1)', g.vector.length >= 2 && g.vector.every(([z, on]) => z >= 1 && on), g);
  ok('geopackage: the file is read in parts (206), not whole', ranged.length > 0 && ranged.every((s) => s === 206), ranged.slice(0, 10));
  await page.screenshot({ path: `${out}/geopackage.png` });
  // A click on a feature: the GeoPackage's index is read near the point (onClick, after onMapClick).
  await click(page, 35.6812, 139.7671);
  await page.waitForTimeout(1500);
  const picked = await bubbles(page);
  ok('geopackage: a click on a feature shows its table and attributes', picked.length === 1 && /^(building|road|railway|waterarea|label)（id \d+）/.test(picked[0]), picked);
  await page.screenshot({ path: `${out}/geopackage-click.png` });
  await page.close();
}

// Vector tiles: a style next to the document, its PMTiles archive read from the server.
{
  const { page } = await open('/ja/vector-tile/');
  await page.waitForFunction(() => document.querySelector('mc-vector-tile-layer')?.rasterStates?.length > 0, null, { timeout: 20000 }).catch(() => {});
  await page.waitForTimeout(3000);
  const v = await page.evaluate(() => document.querySelector('mc-vector-tile-layer').rasterStates.length);
  ok('vector-tile: the style is drawn (ground and labels)', v >= 2, v);
  await page.screenshot({ path: `${out}/vector-tile.png` });
  await page.close();
}

// Clustering: 40 markers, fewer clusters on the map.
{
  const { page } = await open('/ja/marker-cluster/');
  // Markers { source = "./post-offices.csv" }: every row a marker, its columns the extra.
  await page.waitForFunction(() => [...(document.querySelector('mc-marker-cluster-group mc-markers')?.states ?? [])].length > 0, null, { timeout: 15000 });
  const c = await page.evaluate(() => {
    const group = document.querySelector('mc-marker-cluster-group');
    const states = [...group.querySelector('mc-markers').states];
    return { markers: states.length, scope: group.hasAttribute('data-mc-map'), first: states[0].extra, clustered: group.strategy.markerManager.allEntities().length };
  });
  ok('marker-cluster: the CSV file\'s 24526 markers inside the group, the columns as extra',
    c.markers === 24526 && c.scope && c.first.name === '円山西町簡易郵便局' && c.first.address === '円山西町3-3-1' && c.clustered > 0, c);
  // A marker's onClick (the block's handler on every state of the file) opens the bubble with its extra.
  const bubble = await page.evaluate(async () => {
    const state = [...document.querySelector('mc-markers').states].find((s) => s.extra.name === '八重洲地下街郵便局');
    state.onClick(state);
    await new Promise((r) => setTimeout(r, 300));
    const el = document.querySelector('mc-info-bubble');
    return { text: el?.textContent.replace(/\s+/g, ' ').trim(), visible: el ? getComputedStyle(el).visibility : null };
  });
  ok('marker-cluster: clicking a marker of the file shows its name and address in the bubble',
    bubble.text?.includes('八重洲地下街郵便局') && bubble.text.includes('八重洲2-1') && bubble.visible === 'visible', bubble);
  // A map click (no data layer takes it) closes the bubble, so it does not cover the clusters below.
  await page.evaluate(() => document.querySelector('mc-maplibre-map-view').onMapClick({ latitude: 0, longitude: 0 }));
  await page.waitForTimeout(300);

  // clusterIcons: each cluster has the image of its step and its count as the label,
  // and the image is on screen at the first render (it loads after the marker is added).
  await page.locator('mc-marker-cluster-group').evaluate((el) => el.closest('mc-maplibre-map-view').scrollIntoView({ block: 'center' }));
  await page.waitForTimeout(3000);
  const clusters = await page.evaluate(() => {
    const group = document.querySelector('mc-marker-cluster-group');
    const map = group.closest('mc-maplibre-map-view');
    const box = map.getBoundingClientRect();
    return group.strategy.markerManager.allEntities()
      .filter((e) => e.state.id.startsWith('cluster_'))
      .map((e) => {
        const p = map.controller.holder.toScreenOffset(e.state.position);
        return { count: e.state.extra.count, label: e.state.icon.label, url: e.state.icon.imageUrl, x: box.left + p.x, y: box.top + p.y };
      })
      // On screen, inside the map's frame (clusters past its edges are clipped).
      .filter((k) => k.x > box.left + 30 && k.x < box.right - 30 && k.y > box.top + 30 && k.y < box.bottom - 30 && k.y < innerHeight);
  });
  const step = (n) => (n >= 50 ? 'cluster-l' : n >= 10 ? 'cluster-m' : 'cluster-s');
  ok('marker-cluster: clusterIcons pick the image by count, the count as the label',
    clusters.length > 0 && clusters.every((k) => k.label === String(k.count) && k.url.includes(step(k.count))), clusters);
  // The centre of each icon is its fill colour, not the map (a blank icon showed only after the camera moved).
  const fills = { 'cluster-s': [14, 165, 164], 'cluster-m': [245, 158, 11], 'cluster-l': [225, 29, 72] };
  const shot = (await page.screenshot()).toString('base64');
  const drawn = await page.evaluate(async ({ shot, points }) => {
    const img = new Image();
    img.src = `data:image/png;base64,${shot}`;
    await img.decode();
    const canvas = document.createElement('canvas');
    canvas.width = img.width;
    canvas.height = img.height;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(img, 0, 0);
    // Around the centre: above, left and right of it (one of them is off the label's digits).
    return points.map((p) => [[0, -10], [-12, 0], [12, 0]].map(([dx, dy]) => [...ctx.getImageData(Math.round(p.x + dx), Math.round(p.y + dy), 1, 1).data.slice(0, 3)]));
  }, { shot, points: clusters });
  // Clusters that another one overlaps are left out (its icon may be on top).
  const alone = (k) => clusters.every((o) => o === k || Math.hypot(o.x - k.x, o.y - k.y) > 60);
  const fillOk = clusters
    .map((k, i) => ({ count: k.count, alone: alone(k), px: drawn[i], ok: drawn[i].some((px) => px.every((v, j) => Math.abs(v - fills[step(k.count)][j]) < 40)) }))
    .filter((d) => d.alone);
  ok('marker-cluster: the cluster images are drawn at the first render', fillOk.length >= 5 && fillOk.every((d) => d.ok), fillOk);
  await page.screenshot({ path: `${out}/marker-cluster.png` });
  await page.close();
}

// Heatmap: 120 points of one HeatmapPoints reach the overlay (its collector), and tiles are drawn.
{
  const { page } = await open('/ja/heatmap/');
  await page.waitForTimeout(2000);
  const n = await page.evaluate(() => {
    const points = document.querySelector('mc-heatmap-overlay mc-heatmap-points');
    return { states: points?.states.length, collected: document.querySelector('mc-heatmap-overlay').collected?.size };
  });
  ok('heatmap: HeatmapPoints hands its 120 points to the overlay', n.states === 120 && n.collected === 120, n);
  await page.close();
}

// Script samples.
{
  const { page } = await open('/ja/script-vars/');
  const pos = () => page.evaluate(() => {
    const p = document.getElementById('bus').state.position;
    return [p.latitude, p.longitude];
  });
  const a = await pos();
  await page.waitForTimeout(1500);
  const b = await pos();
  ok('script-vars: the script moves the bus', a.join() !== b.join(), { a, b });
  await page.close();
}
{
  const { page } = await open('/ja/threejs-object/');
  const canvases = await page.evaluate(() => document.querySelectorAll('#threejs-map canvas').length);
  ok('threejs-object: the three.js canvas is over the map', canvases >= 2, canvases);
  await page.close();
}

// The other languages: their pages load and open the bubble they write; a page not written
// in the language yet is the Japanese one, marked as such. The sidebar is the language's.
const LANGS = ['en', 'de', 'es-419', 'th', 'hi'];
const PROVIDER_HEADING = { en: 'Providers', de: 'Kartenanbieter', 'es-419': 'Proveedores', th: 'ผู้ให้บริการแผนที่', hi: 'प्रोवाइडर' };
const sampleFile = (id, lang) => new URL(`../src/content/samples/${id}/${lang}.md`, import.meta.url);
for (const lang of LANGS) {
  const written = PAGES.filter((id) => existsSync(sampleFile(id, lang)));
  ok(`${lang}: the provider pages are written`, written.filter((id) => id.endsWith('-map')).length === 13, written);
  for (const id of written) {
    const { page, errors } = await open(`/${lang}/${id}/`);
    const state = await page.evaluate(() => ({
      maps: [...document.querySelectorAll('.mapconductor-map > [data-mc-map]')].map((m) => !!m.controller),
      htmlLang: document.documentElement.lang,
      articleLang: document.querySelector('article.markdown').getAttribute('lang'),
      headings: [...document.querySelectorAll('.sidebar h2')].map((h) => h.textContent),
    }));
    ok(`${lang}/${id}: maps load, the page and sidebar in ${lang}`, state.maps.length > 0 && state.maps.every(Boolean) &&
      state.htmlLang === lang && state.articleLang === null && state.headings.includes(PROVIDER_HEADING[lang]), state);
    const real = PROVIDER_PAGE.test(id) ? errors.filter((e) => !KEY_ORIGIN_ERRORS.some((re) => re.test(e))) : errors;
    ok(`${lang}/${id}: no console errors`, real.length === 0, real);
    // The station's bubble, in the language (not on the pages whose key refuses this origin).
    const station = readFileSync(sampleFile(id, lang), 'utf8').match(/content \{ \*\*(.+?)\*\*/)?.[1];
    if (station && !PROVIDER_PAGE.test(id)) {
      const ids = await page.evaluate(() => [...document.querySelectorAll('.mapconductor-map > [data-mc-map]')].map((m) => m.id));
      const map = ids[ids.length - 1];
      await page.evaluate((id) => document.getElementById(id).scrollIntoView({ block: 'center' }), map);
      await page.waitForTimeout(2000);
      await click(page, 35.6812, 139.7671, map, -15);
      // A slow map (ArcGIS 2D under load) opens it a moment later.
      await page.waitForFunction(() => [...document.querySelectorAll('mc-info-bubble')]
        .some((b) => getComputedStyle(b).visibility === 'visible'), null, { timeout: 8000 }).catch(() => {});
      const b = await bubbles(page);
      ok(`${lang}/${id}: the marker opens its bubble (${station})`, b.some((t) => t.startsWith(station)), b);
      await page.screenshot({ path: `${out}/${lang}-${id}.png` });
    }
    await page.close();
  }
  const { page } = await open(`/${lang}/hello-map/`);
  const fallback = await page.evaluate(() => document.querySelector('article.markdown').getAttribute('lang'));
  ok(`${lang}: a page not written in it yet is the Japanese one, marked lang="ja"`, fallback === 'ja', fallback);
  await page.close();
}

console.log(JSON.stringify(res, null, 2));
await browser.close();
process.exit(Object.values(res).every((v) => v === 'OK') ? 0 : 1);
