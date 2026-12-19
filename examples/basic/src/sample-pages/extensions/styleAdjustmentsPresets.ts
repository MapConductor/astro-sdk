/**
 * The style-adjustments page's presets as plain values (read by both the
 * page's frontmatter and its script, so no package imports here). The rules
 * they become are in styleAdjustmentsRules.ts.
 */
import type { Phrase } from '../../samples/language';

export type StylePreset = 'roads' | 'night' | 'water' | 'asAuthored';

export const STYLE_PRESETS: readonly StylePreset[] = ['roads', 'night', 'water', 'asAuthored'];

export const STYLE_PRESET_LABELS: Record<StylePreset, Phrase> = {
  roads: { en: 'Roads', ja: '道路', 'es-419': 'Vías', de: 'Straßen', th: 'ถนน', hi: 'सड़कें' },
  night: { en: 'Night', ja: 'ナイト', 'es-419': 'Noche', de: 'Nacht', th: 'กลางคืน', hi: 'रात' },
  water: { en: 'Water', ja: '水域', 'es-419': 'Agua', de: 'Wasser', th: 'น้ำ', hi: 'जल' },
  asAuthored: {
    en: 'As authored',
    ja: '元のまま',
    'es-419': 'Como se creó',
    de: 'Wie erstellt',
    th: 'ตามต้นฉบับ',
    hi: 'मूल रूप में',
  },
};
