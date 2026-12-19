/**
 * The GBIF page's choices and their names (the React / Vue page's TAXA /
 * MEASURES / PERIODS / MONTHS). Read by the page's frontmatter and its
 * script, so plain values only: no package imports here.
 */

export type GbifTaxon = 'Aves' | 'Insecta' | 'Mammalia';
export type GbifMeasure = 'records' | 'species';
export type GbifPeriod = 'year' | 'month';

/** `Phrase` from samples/language, kept structural so this file imports nothing. */
type Words = { en: string; ja: string };

export const GBIF_TAXA: Record<GbifTaxon, Words> = {
  Aves: { en: 'Birds', ja: '鳥類' },
  Insecta: { en: 'Insects', ja: '昆虫' },
  Mammalia: { en: 'Mammals', ja: '哺乳類' },
};

export const GBIF_MEASURES: Record<GbifMeasure, Words> = {
  records: { en: 'Records', ja: '観測記録の数' },
  species: { en: 'Species', ja: '種の数' },
};

export const GBIF_PERIODS: Record<GbifPeriod, Words> = {
  year: { en: 'One year', ja: '年ごと' },
  month: { en: 'One month, 2010 onwards', ja: '月ごと（2010年以降）' },
};

export const GBIF_MONTHS: Words[] = [
  { en: 'January', ja: '1月' }, { en: 'February', ja: '2月' }, { en: 'March', ja: '3月' },
  { en: 'April', ja: '4月' }, { en: 'May', ja: '5月' }, { en: 'June', ja: '6月' },
  { en: 'July', ja: '7月' }, { en: 'August', ja: '8月' }, { en: 'September', ja: '9月' },
  { en: 'October', ja: '10月' }, { en: 'November', ja: '11月' }, { en: 'December', ja: '12月' },
];

/** The page's starting choices (the Vue page's refs). */
export const GBIF_INITIAL = { taxon: 'Aves' as GbifTaxon, measure: 'records' as GbifMeasure, period: 'year' as GbifPeriod, year: 2024, month: 5 };
