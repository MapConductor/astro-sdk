// The React / Vue examples' samples/i18n.ts. A page is rendered once per
// language, so `t` is a plain function of the language the page was built for.
import { isSupportedLanguage, translate, type Phrase, type SupportedLanguage } from './language';

export { translate, SUPPORTED_LANGUAGES, isSupportedLanguage } from './language';
export type { Phrase, SupportedLanguage } from './language';

export function getLanguageFromPath(pathname: string): SupportedLanguage {
  const language = pathname.split('/').filter(Boolean).at(-1);
  return isSupportedLanguage(language) ? language : 'en';
}

/** `const t = i18n(lang)` in a page's frontmatter; `t({ en, ja, ... })`. */
export function i18n(language: SupportedLanguage) {
  return (phrase: Phrase) => translate(language, phrase);
}
