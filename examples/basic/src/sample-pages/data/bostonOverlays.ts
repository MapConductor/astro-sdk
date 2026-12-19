// The framework-free part of the Vue example's polygon/boston/BostonOverlays.ts,
// plus what its LoadingOverlay.vue / PolygonInfo.vue / RoadInfo.vue / TreeInfo.vue
// render, as DOM helpers for the page scripts of the three Boston pages.
import { computeArea, createGeoPoint, type GeoPoint } from '@mapconductor/js-sdk-core';
import type { Phrase } from '../../samples/language';
import type { Building, LandUse, LoadProgress } from './bostonData';

type T = (phrase: Phrase) => string;

/** Land use of a parcel (Property Assessment `LU`, grouped) and how it is drawn. */
export const LAND_USE_STYLES: Record<LandUse, { fill: string; label: Phrase }> = {
  family: {
    fill: 'rgba(250, 204, 21, 0.55)',
    label: { en: '1–3 family', ja: '戸建て・2〜3 世帯', 'es-419': '1 a 3 familias', de: '1–3 Familien', th: 'บ้าน 1–3 ครอบครัว', hi: '1–3 परिवार' },
  },
  apartment: {
    fill: 'rgba(249, 115, 22, 0.55)',
    label: { en: 'Apartments', ja: '集合住宅', 'es-419': 'Departamentos', de: 'Mehrfamilienhaus', th: 'อพาร์ตเมนต์', hi: 'अपार्टमेंट' },
  },
  condo: {
    fill: 'rgba(236, 72, 153, 0.5)',
    label: { en: 'Condominium', ja: '区分所有', 'es-419': 'Condominio', de: 'Eigentumswohnungen', th: 'คอนโดมิเนียม', hi: 'कॉन्डोमिनियम' },
  },
  mixed: {
    fill: 'rgba(168, 85, 247, 0.5)',
    label: { en: 'Residential + commercial', ja: '住商併用', 'es-419': 'Residencial y comercial', de: 'Wohnen + Gewerbe', th: 'ที่อยู่อาศัยผสมพาณิชย์', hi: 'आवासीय + व्यावसायिक' },
  },
  commercial: {
    fill: 'rgba(239, 68, 68, 0.55)',
    label: { en: 'Commercial', ja: '商業', 'es-419': 'Comercial', de: 'Gewerbe', th: 'พาณิชย์', hi: 'व्यावसायिक' },
  },
  industrial: {
    fill: 'rgba(100, 116, 139, 0.6)',
    label: { en: 'Industrial', ja: '工業', 'es-419': 'Industrial', de: 'Industrie', th: 'อุตสาหกรรม', hi: 'औद्योगिक' },
  },
  exempt: {
    fill: 'rgba(59, 130, 246, 0.5)',
    label: { en: 'Exempt (public, institutions)', ja: '非課税（公共・団体）', 'es-419': 'Exento (público, instituciones)', de: 'Steuerfrei (öffentlich)', th: 'ยกเว้นภาษี (รัฐ สถาบัน)', hi: 'कर-मुक्त (सार्वजनिक)' },
  },
  vacant: {
    fill: 'rgba(34, 197, 94, 0.45)',
    label: { en: 'Vacant land', ja: '空き地', 'es-419': 'Terreno baldío', de: 'Brachland', th: 'ที่ดินว่าง', hi: 'खाली ज़मीन' },
  },
  unknown: {
    fill: 'rgba(148, 163, 184, 0.35)',
    label: { en: 'No assessment (roads, islands)', ja: '評価なし（道路・島）', 'es-419': 'Sin tasación (calles, islas)', de: 'Ohne Bewertung (Straßen)', th: 'ไม่มีการประเมิน (ถนน เกาะ)', hi: 'मूल्यांकन नहीं (सड़कें)' },
  },
};

/** Where loading has got to after the data itself is in. */
export type OverlayPhase = LoadProgress | { phase: 'build' } | { phase: 'draw' };

/** The area of a polygon in square metres: its outline less its holes. */
export function areaSquareMetres(building: Building): number {
  const areas = building.rings.map((ring) => {
    const points = [];
    for (let i = 0; i < ring.length; i += 2) points.push(createGeoPoint({ longitude: ring[i]!, latitude: ring[i + 1]! }));
    return computeArea(points);
  });
  return areas.slice(1).reduce((rest, hole) => rest - hole, areas[0] ?? 0);
}

/** "1,234 m²", or hectares from 10,000 m² up. */
export function formatArea(squareMetres: number): string {
  return squareMetres >= 10_000
    ? `${(squareMetres / 10_000).toFixed(2)} ha`
    : `${Math.round(squareMetres).toLocaleString('en-US')} m²`;
}

/** Resolves after the browser has painted, so a state change shows before blocking work. */
export { nextPaint } from './bostonData';

const MB = 1024 * 1024;

/** LoadingOverlay.vue's text and bar for a phase. */
function overlayView(progress: OverlayPhase, shapes: 'polygons' | 'roads' | 'trees', t: T): { text: string; percent: number | null } {
  let percent: number | null = null;
  switch (progress.phase) {
    case 'download': {
      const loaded = (progress.loaded / MB).toFixed(1);
      if (progress.total) {
        percent = Math.round((progress.loaded / progress.total) * 100);
        const total = (progress.total / MB).toFixed(1);
        return { percent, text: t({ en: `Loading data… ${loaded} / ${total} MB`, ja: `データを読み込み中… ${loaded} / ${total} MB`, 'es-419': `Cargando datos… ${loaded} / ${total} MB`, de: `Daten werden geladen… ${loaded} / ${total} MB`, th: `กำลังโหลดข้อมูล… ${loaded} / ${total} MB`, hi: `डेटा लोड हो रहा है… ${loaded} / ${total} MB` }) };
      }
      return { percent, text: t({ en: `Loading data… ${loaded} MB`, ja: `データを読み込み中… ${loaded} MB`, 'es-419': `Cargando datos… ${loaded} MB`, de: `Daten werden geladen… ${loaded} MB`, th: `กำลังโหลดข้อมูล… ${loaded} MB`, hi: `डेटा लोड हो रहा है… ${loaded} MB` }) };
    }
    case 'decode':
      return {
        percent,
        text: shapes === 'roads'
          ? t({ en: 'Reading the roads…', ja: '道路を読み取り中…', 'es-419': 'Leyendo las calles…', de: 'Straßen werden gelesen…', th: 'กำลังอ่านถนน…', hi: 'सड़कें पढ़ी जा रही हैं…' })
          : shapes === 'trees'
            ? t({ en: 'Reading the trees…', ja: '木を読み取り中…', 'es-419': 'Leyendo los árboles…', de: 'Bäume werden gelesen…', th: 'กำลังอ่านต้นไม้…', hi: 'पेड़ पढ़े जा रहे हैं…' })
            : t({ en: 'Reading the polygons…', ja: 'ポリゴンを読み取り中…', 'es-419': 'Leyendo los polígonos…', de: 'Polygone werden gelesen…', th: 'กำลังอ่านโพลีกอน…', hi: 'पॉलीगॉन पढ़े जा रहे हैं…' }),
      };
    case 'build':
      return {
        percent,
        text: shapes === 'roads'
          ? t({ en: 'Preparing the roads…', ja: '道路を準備中…', 'es-419': 'Preparando las calles…', de: 'Straßen werden vorbereitet…', th: 'กำลังเตรียมถนน…', hi: 'सड़कें तैयार हो रही हैं…' })
          : shapes === 'trees'
            ? t({ en: 'Preparing the trees…', ja: '木を準備中…', 'es-419': 'Preparando los árboles…', de: 'Bäume werden vorbereitet…', th: 'กำลังเตรียมต้นไม้…', hi: 'पेड़ तैयार हो रहे हैं…' })
            : t({ en: 'Preparing the polygons…', ja: 'ポリゴンを準備中…', 'es-419': 'Preparando los polígonos…', de: 'Polygone werden vorbereitet…', th: 'กำลังเตรียมโพลีกอน…', hi: 'पॉलीगॉन तैयार हो रहे हैं…' }),
      };
    case 'draw':
      return { percent, text: t({ en: 'Drawing the map…', ja: '地図に描画中…', 'es-419': 'Dibujando el mapa…', de: 'Karte wird gezeichnet…', th: 'กำลังวาดแผนที่…', hi: 'मैप बनाया जा रहा है…' }) };
  }
}

/**
 * `<BostonLoadingOverlay id>`: shows `progress` (the Vue page's `progress` ref;
 * null hides it). Unlike the shared LoadingOverlay it shows at once, as
 * LoadingOverlay.vue of the Boston pages does.
 */
export function bostonLoadingOverlay(id: string, shapes: 'polygons' | 'roads' | 'trees', t: T) {
  const el = document.getElementById(id)!;
  const text = el.querySelector<HTMLElement>('[data-loading-text]')!;
  const bar = el.querySelector<HTMLElement>('[data-loading-bar]')!;
  const fill = el.querySelector<HTMLElement>('[data-loading-fill]')!;
  let current: OverlayPhase | null = null;
  return {
    get progress() { return current; },
    set progress(progress: OverlayPhase | null) {
      current = progress;
      el.hidden = !progress;
      if (!progress) return;
      const view = overlayView(progress, shapes, t);
      text.textContent = view.text;
      bar.hidden = view.percent == null;
      fill.style.width = `${view.percent ?? 0}%`;
    },
  };
}

/** PolygonInfo.vue / RoadInfo.vue / TreeInfo.vue: a key-value table. */
export function renderInfoTable(table: HTMLElement, rows: [string, string][]): void {
  const body = document.createElement('tbody');
  for (const [key, value] of rows) {
    const tr = document.createElement('tr');
    const th = document.createElement('th');
    th.style.cssText = 'text-align:left;font-weight:600;padding-right:10px;white-space:nowrap;color:#475569';
    th.textContent = key;
    const td = document.createElement('td');
    td.style.whiteSpace = 'nowrap';
    td.textContent = value;
    tr.append(th, td);
    body.append(tr);
  }
  table.replaceChildren(body);
}

/**
 * `<InfoBubble position>` whose position a script sets: `<InfoBubble>` (written
 * without `position`) re-reads its `params` attribute, so the position goes there.
 * Null hides it.
 */
export function placeBubble(bubble: HTMLElement, point: GeoPoint | null, contentPadding?: number): void {
  const params = point
    ? { position: { latitude: point.latitude, longitude: point.longitude }, contentPadding }
    : { contentPadding };
  const json = JSON.stringify(params);
  if (bubble.getAttribute('params') !== json) bubble.setAttribute('params', json);
}

/**
 * `?camera=lat,lng,zoom` (the Vue pages' initialParams): the camera a measurement
 * asks for, or null to keep the page's initial camera.
 */
export function cameraParam(): { lat: number; lng: number; zoom: number } | null {
  const [lat, lng, zoom] = (new URLSearchParams(window.location.search).get('camera') ?? '').split(',').map(Number);
  return [lat, lng, zoom].some((n) => !Number.isFinite(n)) ? null : { lat: lat!, lng: lng!, zoom: zoom! };
}
