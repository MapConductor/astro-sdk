/**
 * The languages the samples are written in, and the app's own words.
 * A language is added by writing <page>/<lang>.md files and its entry here;
 * a page not written in it yet shows the first language's page.
 */
export const LANGUAGES = ['ja', 'en', 'de', 'es-419', 'th', 'hi'] as const;
export type Language = (typeof LANGUAGES)[number];
export const DEFAULT_LANGUAGE: Language = 'ja';

export const CATEGORIES = ['start', 'provider', 'bubble', 'marker', 'shape', 'layer', 'extension', 'script'] as const;
export type Category = (typeof CATEGORIES)[number];

interface Ui {
  /** The language's own name, for the switcher. */
  name: string;
  siteTitle: string;
  siteDescription: string;
  categories: Record<Category, string>;
  samples: string;
  source: string;
  previous: string;
  next: string;
}

export const UI: Record<Language, Ui> = {
  ja: {
    name: '日本語',
    siteTitle: 'MapConductor for Astro',
    siteDescription: 'Markdown の中に地図を書く。```mapconductor のコードブロックで書いたサンプル集です。',
    categories: {
      start: 'はじめに',
      provider: 'プロバイダ',
      bubble: '吹き出し',
      marker: 'マーカー',
      shape: '図形',
      layer: 'レイヤー',
      extension: '拡張パッケージ',
      script: 'スクリプトと組み合わせる',
    },
    samples: 'サンプル',
    source: 'このページの Markdown',
    previous: '前へ',
    next: '次へ',
  },
  en: {
    name: 'English',
    siteTitle: 'MapConductor for Astro',
    siteDescription: 'Write maps in Markdown: samples written in ```mapconductor code blocks.',
    categories: {
      start: 'Getting started',
      provider: 'Providers',
      bubble: 'Info bubbles',
      marker: 'Markers',
      shape: 'Shapes',
      layer: 'Layers',
      extension: 'Extensions',
      script: 'With scripts',
    },
    samples: 'Samples',
    source: "This page's Markdown",
    previous: 'Previous',
    next: 'Next',
  },
  de: {
    name: 'Deutsch',
    siteTitle: 'MapConductor for Astro',
    siteDescription: 'Karten in Markdown schreiben: Beispiele in ```mapconductor-Codeblöcken.',
    categories: {
      start: 'Erste Schritte',
      provider: 'Kartenanbieter',
      bubble: 'Infoblasen',
      marker: 'Marker',
      shape: 'Formen',
      layer: 'Ebenen',
      extension: 'Erweiterungen',
      script: 'Mit Skripten',
    },
    samples: 'Beispiele',
    source: 'Das Markdown dieser Seite',
    previous: 'Zurück',
    next: 'Weiter',
  },
  'es-419': {
    name: 'Español (Latinoamérica)',
    siteTitle: 'MapConductor for Astro',
    siteDescription: 'Escribe mapas en Markdown: ejemplos escritos en bloques de código ```mapconductor.',
    categories: {
      start: 'Primeros pasos',
      provider: 'Proveedores',
      bubble: 'Burbujas',
      marker: 'Marcadores',
      shape: 'Figuras',
      layer: 'Capas',
      extension: 'Extensiones',
      script: 'Con scripts',
    },
    samples: 'Ejemplos',
    source: 'El Markdown de esta página',
    previous: 'Anterior',
    next: 'Siguiente',
  },
  th: {
    name: 'ไทย',
    siteTitle: 'MapConductor for Astro',
    siteDescription: 'เขียนแผนที่ใน Markdown: ตัวอย่างที่เขียนด้วยโค้ดบล็อก ```mapconductor',
    categories: {
      start: 'เริ่มต้น',
      provider: 'ผู้ให้บริการแผนที่',
      bubble: 'บับเบิล',
      marker: 'หมุด',
      shape: 'รูปทรง',
      layer: 'เลเยอร์',
      extension: 'แพ็กเกจเสริม',
      script: 'ใช้ร่วมกับสคริปต์',
    },
    samples: 'ตัวอย่าง',
    source: 'Markdown ของหน้านี้',
    previous: 'ก่อนหน้า',
    next: 'ถัดไป',
  },
  hi: {
    name: 'हिन्दी',
    siteTitle: 'MapConductor for Astro',
    siteDescription: 'Markdown में मैप लिखें: ```mapconductor कोड ब्लॉक में लिखे उदाहरण।',
    categories: {
      start: 'शुरुआत',
      provider: 'प्रोवाइडर',
      bubble: 'बबल',
      marker: 'मार्कर',
      shape: 'आकृतियाँ',
      layer: 'लेयर',
      extension: 'एक्सटेंशन',
      script: 'स्क्रिप्ट के साथ',
    },
    samples: 'उदाहरण',
    source: 'इस पेज का Markdown',
    previous: 'पिछला',
    next: 'अगला',
  },
};

export const isLanguage = (value: string): value is Language => (LANGUAGES as readonly string[]).includes(value);
