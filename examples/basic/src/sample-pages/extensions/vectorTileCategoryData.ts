/**
 * The vector-tile page's knobs as plain values (read by both the page's
 * frontmatter and its script, so no package imports here). The rules they
 * become are in vectorTileCategories.ts. Same as the React / Vue examples'
 * categories.ts.
 */

/** A category that can be painted as well as switched off. */
export type ColourCategory = 'water' | 'land' | 'street' | 'building';

/** Everything the page can switch off, painted or not. */
export type Category = ColourCategory | 'label';

import type { Phrase } from '../../samples/language';

export type Palette = Record<ColourCategory, string>;

export const CATEGORY_ORDER: Category[] = ['water', 'land', 'street', 'building', 'label'];

/**
 * The categories with a colour, in order. Labels are not among them: the tint
 * pulls every matched layer towards one colour, and doing that to text would
 * flatten the whole legend by merely opening the page.
 */
export const TINTED: ColourCategory[] = ['water', 'land', 'street', 'building'];

export const DEFAULT_PALETTE: Palette = {
  water: '#3a7ca5',
  land: '#f2efe6',
  street: '#ffffff',
  building: '#d9d0c9',
};

export const CATEGORY_LABELS: Record<Category, Phrase> = {
  water: { en: 'Water', ja: '水域', 'es-419': 'Agua', de: 'Wasser', th: 'แหล่งน้ำ', hi: 'जल' },
  land: { en: 'Land', ja: '陸地', 'es-419': 'Terreno', de: 'Land', th: 'พื้นดิน', hi: 'भूमि' },
  street: { en: 'Roads', ja: '道路', 'es-419': 'Carreteras', de: 'Straßen', th: 'ถนน', hi: 'सड़कें' },
  building: { en: 'Buildings', ja: '建物', 'es-419': 'Edificios', de: 'Gebäude', th: 'อาคาร', hi: 'इमारतें' },
  label: { en: 'Labels', ja: 'ラベル', 'es-419': 'Etiquetas', de: 'Beschriftungen', th: 'ป้ายชื่อ', hi: 'लेबल' },
};
