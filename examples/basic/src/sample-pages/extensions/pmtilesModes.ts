/**
 * The PMTiles page's two modes (the React / Vue examples' MODES), as plain
 * values: read by both the page's frontmatter and its script.
 */
import type { Phrase } from '../../samples/language';

export type PMTilesMode = 'vector' | 'raster';

export const PMTILES_MODES: Record<PMTilesMode, { label: Phrase; caption: Phrase; camera: { lat: number; lng: number; zoom: number } }> = {
  vector: {
    label: {
      en: 'Vector (Florence)',
      ja: 'ベクター（フィレンツェ）',
      'es-419': 'Vectorial (Florencia)',
      de: 'Vektor (Florenz)',
      th: 'เวกเตอร์ (ฟลอเรนซ์)',
      hi: 'वेक्टर (फ़्लोरेंस)',
    },
    caption: {
      en: 'MVT drawn from a pmtiles:// source',
      ja: 'pmtiles:// ソースの MVT を描画',
      'es-419': 'MVT dibujado desde una fuente pmtiles://',
      de: 'MVT aus einer pmtiles://-Quelle gezeichnet',
      th: 'วาด MVT จากซอร์ส pmtiles://',
      hi: 'pmtiles:// स्रोत से MVT बनाया गया',
    },
    camera: { lat: 43.7696, lng: 11.2558, zoom: 14 },
  },
  raster: {
    label: {
      en: 'Raster (Mt. Whitney)',
      ja: 'ラスター（ホイットニー山）',
      'es-419': 'Ráster (monte Whitney)',
      de: 'Raster (Mount Whitney)',
      th: 'แรสเตอร์ (ภูเขาวิทนีย์)',
      hi: 'रास्टर (माउंट व्हिटनी)',
    },
    caption: {
      en: 'WebP tiles served as they are stored',
      ja: 'WebP タイルを格納されたまま配信',
      'es-419': 'Teselas WebP servidas tal como están guardadas',
      de: 'WebP-Kacheln so ausgeliefert, wie sie gespeichert sind',
      th: 'ส่งไทล์ WebP ตามที่จัดเก็บไว้',
      hi: 'WebP टाइलें जैसी संग्रहीत हैं वैसी ही परोसी जाती हैं',
    },
    camera: { lat: 36.5785, lng: -118.2923, zoom: 13 },
  },
};

export const PMTILES_MODE_ORDER: PMTilesMode[] = ['vector', 'raster'];
