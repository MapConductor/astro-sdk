// The sample pages of a language, in the sidebar's order.
import { getCollection, type CollectionEntry } from 'astro:content';
import { CATEGORIES, DEFAULT_LANGUAGE, type Language } from '../i18n/ui';

export type Sample = CollectionEntry<'samples'>;

/** `<page>/<lang>` -> its parts. */
export function idOf(entry: Sample): { page: string; lang: string } {
  const [page, lang] = entry.id.split('/');
  return { page: page!, lang: lang! };
}

/** One entry per page: the language's, else the default language's. */
export async function samplesIn(lang: Language): Promise<Sample[]> {
  const all = await getCollection('samples');
  const byPage = new Map<string, Sample>();
  for (const entry of all) {
    const id = idOf(entry);
    if (id.lang !== lang && id.lang !== DEFAULT_LANGUAGE) continue;
    if (id.lang === lang || !byPage.has(id.page)) byPage.set(id.page, entry);
  }
  return [...byPage.values()].sort(
    (a, b) =>
      CATEGORIES.indexOf(a.data.category) - CATEGORIES.indexOf(b.data.category) ||
      a.data.order - b.data.order ||
      a.id.localeCompare(b.id),
  );
}
