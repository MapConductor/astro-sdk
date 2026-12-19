// Heatmap Layer + Post Office Cluster: node scripts/smoke-cluster.mjs <screenshot dir>  (BASE defaults to the dev server)
// Both pages in en and ja, navigating between them with the sidebar (ClientRouter): data loaded, the heatmap
// raster / the cluster markers on the page's own map, the heatmap following the zoom, clusters changing with
// zoom (wheel zoom + pan included: clusters must not disappear), cluster / marker / bubble clicks, the debug
// hull toggle, own maps destroyed on leaving, console errors.
import { chromium } from 'playwright';
const BASE = process.env.BASE ?? 'http://localhost:4393';
const out = process.argv[2] ?? '.';
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
// Other agents' edits would trigger HMR reloads.
await page.routeWebSocket(/.*/, () => {});
const errors = [];
const retriedErrors = [];
const bad = [];
page.on('console', (m) => { if (m.type() === 'error' && !m.text().startsWith('Failed to load resource')) errors.push(m.text()); });
page.on('pageerror', (e) => errors.push(String(e)));
page.on('response', (r) => {
  if (r.status() < 400 || /\/intro\/.*\.gif/.test(r.url())) return;
  if (r.status() === 504 && /Outdated Optimize Dep/.test(r.statusText())) return; // transient after deps change
  if (/\/dev-toolbar\//.test(r.url())) return;
  bad.push(`${r.status()} ${r.url()}`);
});
const res = {};
let loads = 0;
page.on('load', () => { loads++; });
const ok = (name, cond, detail) => { res[name] = cond ? 'OK' : `FAIL ${JSON.stringify(detail)}`; };
const ev = (fn, arg) => page.evaluate(fn, arg);
const dismissIntro = () => ev(() => document.querySelector('[data-intro-close]')?.click());
const settle = async (ms = 1500) => { await page.waitForTimeout(ms); await dismissIntro(); await page.waitForTimeout(200); };

const HEAT_MAP = 'heatmap-layer-map';
const CLUSTER_MAP = 'post-office-cluster-map';

/** goto (retried over a transient 500/504 from the dev server) + wait for the page's own map. */
const gotoReady = async (url, mapId) => {
  for (let i = 0; i < 6; i++) {
    const r = await page.goto(url);
    if (r && r.status() === 200) {
      // A 500 / 504 from the dev server while another agent edits is retried, not a page fault.
      for (let k = bad.length - 1; k >= 0; k--) if (bad[k].endsWith(` ${url}`)) bad.splice(k, 1);
      try { await page.waitForLoadState('load'); await page.waitForFunction((id) => document.getElementById(id)?.controller, mapId, { timeout: 20000 }); await ev((id) => document.getElementById(id).loaded, mapId); return; }
      catch { /* reload */ }
    }
    await page.waitForTimeout(3000);
  }
  throw new Error(`map never loaded: ${url}`);
};

const navigate = async (lang, pageId) => {
  await page.click(`.desktop-sidebar a[href="/maplibre/${pageId}/${lang}"]`);
  await page.waitForFunction((p) => location.pathname === p, `/maplibre/${pageId}/${lang}`);
};

const waitIdle = (mapId) => ev((id) => new Promise((resolve) => {
  const gl = document.getElementById(id).controller.getMap();
  if (!gl.isMoving()) { resolve(); return; }
  gl.once('idle', () => resolve());
  setTimeout(resolve, 5000);
}), mapId);

const camera = (mapId) => ev((id) => { const c = document.getElementById(id).state.cameraPosition; return { zoom: c.zoom, tilt: c.tilt, lat: c.position.latitude, lng: c.position.longitude }; }, mapId);

/** Screen point (page coords) of a geo point on a map element. */
const screenPoint = (mapId, position) => ev(async ([id, p]) => {
  const m = document.getElementById(id);
  const o = await m.controller.holder.toScreenOffset(p);
  const r = m.getBoundingClientRect();
  return o ? { x: r.left + o.x, y: r.top + o.y } : null;
}, [mapId, position]);

/** Strongly coloured pixels in the element (the Toner basemap is black and white: colour = heatmap). */
const colourPixels = async (selector) => {
  const b64 = (await page.locator(selector).screenshot()).toString('base64');
  return ev(async (data) => {
    const bmp = await createImageBitmap(await (await fetch(`data:image/png;base64,${data}`)).blob());
    const c = new OffscreenCanvas(bmp.width, bmp.height);
    const g = c.getContext('2d');
    g.drawImage(bmp, 0, 0);
    const d = g.getImageData(0, 0, bmp.width, bmp.height).data;
    let red = 0; let green = 0;
    for (let i = 0; i < d.length; i += 4) {
      const [r, gr, b] = [d[i], d[i + 1], d[i + 2]];
      if (r > 180 && gr < 110 && b < 110) red++;
      else if (gr > 150 && r < 200 && b < 110 && gr - b > 80) green++;
    }
    return { red, green };
  }, b64);
};

/** The cluster group's rendered entities (clusters + single markers) and what MapLibre draws. */
const clusterView = () => ev(([mapId]) => {
  const g = document.getElementById('post-office-cluster-group');
  const m = document.getElementById(mapId);
  const ents = g?.strategy ? [...g.strategy.renderedMarkerEntities.values()] : [];
  const gl = m?.controller?.getMap();
  return {
    clusters: ents.filter((e) => e.state.id.startsWith('cluster_')).length,
    singles: ents.filter((e) => e.state.id.startsWith('po-')).length,
    ids: ents.map((e) => e.state.id).sort().join(','),
    drawn: gl ? gl.queryRenderedFeatures({ layers: ['mc-marker-layer'] }).length : -1,
    zoom: m?.state.cameraPosition.zoom,
  };
}, [CLUSTER_MAP]);

/** The rendered entity nearest the map's centre, of one kind, with its screen point. */
const nearestEntity = (prefix) => ev(async ([mapId, pre]) => {
  const g = document.getElementById('post-office-cluster-group');
  const m = document.getElementById(mapId);
  const r = m.getBoundingClientRect();
  const cx = r.left + r.width / 2; const cy = r.top + r.height / 2;
  let best = null;
  for (const e of g.strategy.renderedMarkerEntities.values()) {
    if (!e.state.id.startsWith(pre)) continue;
    const o = await m.controller.holder.toScreenOffset(e.state.position);
    if (!o) continue;
    const x = r.left + o.x; const y = r.top + o.y;
    if (x < r.left + 40 || x > r.right - 40 || y < r.top + 60 || y > r.bottom - 220) continue; // clear of the panel
    const d = Math.hypot(x - cx, y - cy);
    if (!best || d < best.d) best = { id: e.state.id, x, y, d, position: e.state.position, extra: e.state.extra };
  }
  return best;
}, [CLUSTER_MAP, prefix]);

const runLanguage = async (lang) => {
  const L = (s) => `${lang}: ${s}`;

  // ================================================================ post office cluster
  await gotoReady(`${BASE}/maplibre/post-office-cluster/${lang}`, CLUSTER_MAP);
  await page.waitForFunction(() => (document.getElementById('post-office-cluster-group')?.markers ?? []).length > 0, null, { timeout: 20000 });
  await settle(3000);
  const sharedHandle = await page.evaluateHandle(() => document.getElementById('map'));
  const c0 = await ev(() => {
    const g = document.getElementById('post-office-cluster-group');
    const m = document.getElementById('post-office-cluster-map');
    return { n: g.markers.length, strategy: !!g.strategy, icon: typeof g.clusterIconProvider === 'function',
      click: typeof g.onClusterClick === 'function', design: m.state.mapDesignType.id,
      readyNote: !document.querySelector('[data-post-office-cluster-ready-note]').hidden,
      note: document.querySelector('[data-post-office-cluster-ready-note]').textContent,
      label: document.querySelector('label[style*="flex"]').textContent.trim(),
      title: document.querySelector('.control-panel-title').textContent.trim(),
      sharedMarkers: false };
  });
  ok(L('cluster: 24526 markers given to the group, icon provider + click set'), c0.n === 24526 && c0.strategy && c0.icon && c0.click, c0);
  ok(L('cluster: texts'), c0.readyNote && c0.design === 'osm-bright-ja' && (lang === 'ja'
    ? c0.title === '郵便局クラスタリング（24,526件）' && c0.note.startsWith('クラスター') && c0.label === 'デバッグ用の外周ポリゴンを表示'
    : c0.title === 'Post Office Clusters (24,526 markers)' && c0.note.startsWith('Click a cluster') && c0.label === 'Show debug hull polygons'), c0);
  const v10 = await clusterView();
  ok(L('cluster: clusters drawn at zoom 10'), v10.clusters >= 20 && v10.drawn >= 20 && Math.abs(v10.zoom - 10) < 0.1, { ...v10, ids: undefined });
  await page.screenshot({ path: `${out}/cluster-${lang}-z10.png` });

  // Zoom (programmatic) changes the clusters.
  await ev(() => { const s = document.getElementById('post-office-cluster-map').state; s.moveCameraTo(s.cameraPosition.copy({ zoom: 13 }), 0); });
  await page.waitForTimeout(2500);
  const v13 = await clusterView();
  ok(L('cluster: zoom 13 re-clusters'), v13.ids !== v10.ids && v13.clusters + v13.singles > 0 && v13.drawn > 0 && v13.singles > v10.singles, { z10: { c: v10.clusters, s: v10.singles }, z13: { ...v13, ids: undefined } });
  await page.screenshot({ path: `${out}/cluster-${lang}-z13.png` });

  // Wheel zoom then pan, twice each way: the clusters must stay.
  const box = await page.locator(`#${CLUSTER_MAP}`).boundingBox();
  const cx = box.x + box.width / 2; const cy = box.y + box.height / 2 - 60;
  const wheelPan = [];
  for (const [dy, panX] of [[-240, 180], [-240, -160], [360, 120], [360, -200]]) {
    await page.mouse.move(cx, cy);
    for (let i = 0; i < 3; i++) { await page.mouse.wheel(0, dy / 3); await page.waitForTimeout(40); }
    await page.waitForTimeout(1500);
    const afterWheel = await clusterView();
    await page.mouse.move(cx, cy);
    await page.mouse.down();
    for (let i = 1; i <= 10; i++) { await page.mouse.move(cx + (panX * i) / 10, cy + (40 * i) / 10); await page.waitForTimeout(16); }
    await page.mouse.up();
    await page.waitForTimeout(1800);
    const afterPan = await clusterView();
    wheelPan.push({ wheelZoom: +afterWheel.zoom.toFixed(2), wheelDrawn: afterWheel.drawn, wheelEnts: afterWheel.clusters + afterWheel.singles,
      panDrawn: afterPan.drawn, panEnts: afterPan.clusters + afterPan.singles });
  }
  ok(L('cluster: wheel zoom + pan keep the clusters'), wheelPan.every((w) => w.wheelDrawn > 0 && w.wheelEnts > 0 && w.panDrawn > 0 && w.panEnts > 0)
    && new Set(wheelPan.map((w) => Math.round(w.wheelZoom))).size > 1, wheelPan);
  await page.screenshot({ path: `${out}/cluster-${lang}-wheel-pan.png` });

  // Cluster click: zooms in on its members (+2).
  await ev(() => { const s = document.getElementById('post-office-cluster-map').state; s.moveCameraTo(s.cameraPosition.copy({ position: { latitude: 35.68049, longitude: 139.76669 }, zoom: 10, bearing: 0, tilt: 0 }), 0); });
  await page.waitForTimeout(2500);
  const cl = await nearestEntity('cluster_');
  await page.mouse.click(cl.x, cl.y);
  await page.waitForTimeout(1800);
  const afterCluster = await camera(CLUSTER_MAP);
  ok(L('cluster: cluster click zooms in by 2'), cl && Math.abs(afterCluster.zoom - 12) < 0.15, { cl: cl && { id: cl.id }, afterCluster });
  await page.screenshot({ path: `${out}/cluster-${lang}-cluster-click.png` });

  // Debug hull polygons on / off.
  await page.click('#post-office-cluster-debug-hulls');
  await page.waitForTimeout(1500);
  const hullsOn = await ev(() => document.getElementById('post-office-cluster-map').controller.getMap().queryRenderedFeatures({ layers: ['polygon-fill-layer'] }).length);
  await page.screenshot({ path: `${out}/cluster-${lang}-hulls.png` });
  await page.click('#post-office-cluster-debug-hulls');
  await page.waitForTimeout(1500);
  const hullsOff = await ev(() => document.getElementById('post-office-cluster-map').controller.getMap().queryRenderedFeatures({ layers: ['polygon-fill-layer'] }).length);
  ok(L('cluster: debug hull polygons toggle'), hullsOn > 0 && hullsOff === 0, { hullsOn, hullsOff });

  // A single marker: click opens the bubble, the bubble zooms in, a map click closes it.
  await ev(() => { const s = document.getElementById('post-office-cluster-map').state; s.moveCameraTo(s.cameraPosition.copy({ position: { latitude: 35.6812, longitude: 139.7671 }, zoom: 16 }), 0); });
  await page.waitForTimeout(3000);
  const single = await nearestEntity('po-');
  await page.mouse.click(single.x, single.y - 6);
  await page.waitForTimeout(800);
  const bubble = await ev(() => {
    const b = document.getElementById('post-office-cluster-bubble');
    return { vis: getComputedStyle(b).visibility, name: b.querySelector('[data-post-office-cluster-name]').textContent,
      address: b.querySelector('[data-post-office-cluster-address]').textContent };
  });
  ok(L('cluster: marker click opens the bubble'), single && bubble.vis === 'visible' && bubble.name === single.extra.name && bubble.address === single.extra.address, { bubble, single: single && single.extra });
  await page.screenshot({ path: `${out}/cluster-${lang}-bubble.png` });
  await page.click('#post-office-cluster-bubble [data-post-office-cluster-zoom]');
  await page.waitForTimeout(3000);
  const zoomed = await camera(CLUSTER_MAP);
  ok(L('cluster: bubble click zooms to 18, tilt 30'), Math.abs(zoomed.zoom - 18) < 0.1 && Math.abs(zoomed.tilt - 30) < 1, zoomed);
  await page.mouse.click(box.x + box.width - 120, box.y + 120);
  await page.waitForTimeout(600);
  ok(L('cluster: map click closes the bubble'), await ev(() => getComputedStyle(document.getElementById('post-office-cluster-bubble')).visibility === 'hidden'), null);

  // ================================================================ cluster -> heatmap
  const clusterMapHandle = await page.evaluateHandle(() => document.getElementById('post-office-cluster-map'));
  const groupHandle = await page.evaluateHandle(() => document.getElementById('post-office-cluster-group'));
  await navigate(lang, 'heatmap-layer');
  await page.waitForFunction((id) => document.getElementById(id)?.controller, HEAT_MAP, { timeout: 20000 });
  await ev((id) => document.getElementById(id).loaded, HEAT_MAP);
  await page.waitForFunction(() => (document.getElementById('heatmap-points')?.states ?? []).length > 0, null, { timeout: 20000 });
  await settle(3500);
  await waitIdle(HEAT_MAP);
  const h0 = await ev(([shared, oldMap, oldGroup]) => {
    const m = document.getElementById('heatmap-layer-map');
    const o = document.getElementById('heatmap-overlay');
    const gl = m.controller.getMap();
    const heatLayers = gl.getStyle().layers.filter((l) => l.id.includes('heatmap')).map((l) => l.id);
    const sharedGl = document.getElementById('map').controller.getMap();
    return { same: shared === document.getElementById('map'),
      clusterMapGone: !document.getElementById('post-office-cluster-map') && !oldMap.isConnected && oldMap.controller === null,
      groupGone: !oldGroup.isConnected && oldGroup.strategy === null,
      sharedClean: !sharedGl.getStyle().layers.some((l) => /heatmap/.test(l.id)),
      n: document.getElementById('heatmap-points').states.length, heatLayers,
      design: m.state.mapDesignType.id, zoom: m.state.cameraPosition.zoom, rendererZoom: o.renderer?.cameraZoomQuantized,
      readyNote: !document.querySelector('[data-heatmap-ready-note]').hidden && document.querySelector('[data-heatmap-loading-note]').hidden,
      note: document.querySelector('[data-heatmap-ready-note]').textContent.trim(),
      title: document.querySelector('.control-panel-title').textContent.trim() };
  }, [sharedHandle, clusterMapHandle, groupHandle]);
  ok(L('nav cluster->heatmap: shared map persisted, cluster map + group torn down'), h0.same && h0.clusterMapGone && h0.groupGone && h0.sharedClean, h0);
  ok(L('heatmap: 24526 points, one heatmap raster on its own map (Toner)'), h0.n === 24526 && h0.heatLayers.length === 1 && h0.design === 'maptiler-toner-en' && Math.abs(h0.zoom - 10) < 0.1, h0);
  ok(L('heatmap: texts'), h0.readyNote && (lang === 'ja'
    ? h0.title === 'ヒートマップレイヤー（24,526件）' && h0.note === '郵便局データをヒートマップで表示しています。'
    : h0.title === 'Heatmap Layer (24,526 points)' && h0.note === 'Postal-office data is displayed as a heatmap.'), h0);
  ok(L('heatmap: renderer at the camera zoom'), Math.abs(h0.rendererZoom - 10) < 0.05, h0.rendererZoom);
  const px10 = await colourPixels(`#${HEAT_MAP}`);
  ok(L('heatmap: drawn (red core, green edge)'), px10.red > 300 && px10.green > 3000, px10);
  await page.screenshot({ path: `${out}/heatmap-${lang}-z10.png` });

  // Wheel zoom: the renderer follows, the heatmap stays drawn.
  const hbox = await page.locator(`#${HEAT_MAP}`).boundingBox();
  await page.mouse.move(hbox.x + hbox.width / 2, hbox.y + hbox.height / 2 - 60);
  for (let i = 0; i < 4; i++) { await page.mouse.wheel(0, -100); await page.waitForTimeout(40); }
  await page.waitForTimeout(1500);
  await waitIdle(HEAT_MAP);
  await page.waitForTimeout(1200);
  const hz = await ev(() => ({ zoom: document.getElementById('heatmap-layer-map').state.cameraPosition.zoom,
    rendererZoom: document.getElementById('heatmap-overlay').renderer.cameraZoomQuantized }));
  const pxZ = await colourPixels(`#${HEAT_MAP}`);
  // The renderer quantizes the zoom to 0.25 steps (HeatmapTileRenderer.CAMERA_ZOOM_KEY_SCALE).
  ok(L('heatmap: wheel zoom, renderer follows, still drawn'), hz.zoom > 10.3 && Math.abs(hz.rendererZoom - hz.zoom) <= 0.13 && pxZ.red + pxZ.green > 3000, { hz, pxZ });
  await page.screenshot({ path: `${out}/heatmap-${lang}-wheel.png` });

  // The overlay's state: a larger radius, then lower opacity, redraws (new tile URL).
  const before = await ev(() => document.getElementById('heatmap-overlay').rasterState.source.template);
  await ev(() => { const o = document.getElementById('heatmap-overlay'); o.state.radiusPx = 40; o.refresh(); });
  await page.waitForTimeout(2500);
  const pxR = await colourPixels(`#${HEAT_MAP}`);
  const after = await ev(() => document.getElementById('heatmap-overlay').rasterState.source.template);
  await page.screenshot({ path: `${out}/heatmap-${lang}-radius40.png` });
  ok(L('heatmap: state change + refresh redraws'), before !== after && pxR.red > pxZ.red * 1.3 && pxR.green > pxZ.green, { before, after, pxZ, pxR });

  // ================================================================ heatmap -> cluster
  const heatMapHandle = await page.evaluateHandle(() => document.getElementById('heatmap-layer-map'));
  const overlayHandle = await page.evaluateHandle(() => document.getElementById('heatmap-overlay'));
  await navigate(lang, 'post-office-cluster');
  await page.waitForFunction((id) => document.getElementById(id)?.controller, CLUSTER_MAP, { timeout: 20000 });
  await page.waitForFunction(() => document.getElementById('post-office-cluster-group')?.strategy?.renderedMarkerEntities.size > 0, null, { timeout: 20000 });
  await settle(2500);
  const back = await ev(([shared, oldMap, oldOverlay]) => ({
    same: shared === document.getElementById('map'),
    heatGone: !document.getElementById('heatmap-layer-map') && !oldMap.isConnected && oldMap.controller === null,
    overlayDetached: !oldOverlay.isConnected && oldOverlay.renderer === null,
    hullsOff: !document.getElementById('post-office-cluster-debug-hulls').checked,
  }), [sharedHandle, heatMapHandle, overlayHandle]);
  const vBack = await clusterView();
  ok(L('nav heatmap->cluster: heatmap map + overlay torn down, clusters again'), back.same && back.heatGone && back.overlayDetached && back.hullsOff
    && vBack.clusters >= 20 && vBack.drawn >= 20, { back, vBack: { ...vBack, ids: undefined } });

  // ================================================================ cluster -> post office (a shared-map-free neighbour)
  await navigate(lang, 'circle');
  await settle(2000);
  const circle = await ev(() => ({ clusterGone: !document.getElementById('post-office-cluster-map'),
    sharedOk: !!document.getElementById('map').controller,
    sharedMarkers: document.getElementById('map').controller.getMap().queryRenderedFeatures({ layers: ['mc-marker-layer'] })
      .filter((f) => String(f.properties?.id ?? '').match(/^(cluster_|po-)/)).length }));
  ok(L('nav cluster->circle: no cluster markers left'), circle.clusterGone && circle.sharedOk && circle.sharedMarkers === 0, circle);
};

for (const lang of ['en', 'ja']) {
  for (let attempt = 1; ; attempt++) {
    const before = loads;
    const snapshot = { ...res };
    const errorsBefore = errors.length;
    try {
      await runLanguage(lang);
      if (loads === before + 1) break;
      throw new Error(`reloaded ${loads - before - 1} time(s) during the run`);
    } catch (error) {
      if (attempt >= 4) { res[`${lang}: exception`] = String(error).split('\n').slice(0, 2).join(' '); break; }
      for (const k of Object.keys(res)) if (!(k in snapshot)) delete res[k];
      // Errors of an abandoned attempt (dev-server reloads, a style server hiccup) are shown, not counted.
      retriedErrors.push(...errors.splice(errorsBefore));
      console.error(`${lang} attempt ${attempt} failed: ${String(error).split('\n')[0]}; retrying`);
    }
  }
}

res.fullLoads = loads;
res.errors = errors;
res.errorsInRetriedAttempts = retriedErrors;
res.badResponses = bad;
console.log(JSON.stringify(res, null, 2));
await browser.close();
process.exit(Object.values(res).some((v) => typeof v === 'string' && v.startsWith('FAIL')) || errors.length || bad.length ? 1 : 0);
