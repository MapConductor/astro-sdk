/**
 * The languages the samples are written in, and the app's own words.
 * A language is added by writing <page>/<lang>.md files and its entry here;
 * a page not written in it yet shows the first language's page.
 */
export const LANGUAGES = ['ja'] as const;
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
};

export const isLanguage = (value: string): value is Language => (LANGUAGES as readonly string[]).includes(value);
