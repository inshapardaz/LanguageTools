import { createContext, useContext } from 'react';
import Cookies from 'js-cookie';
import en, { type TranslationKeys } from './en';
import ur from './ur';

export type Locale = 'en' | 'ur';

const translations: Record<Locale, Record<TranslationKeys, string>> = { en, ur };

// Shares the same cookie key as the other Nawishta apps (main-site, library-ui, library-editor),
// so the language choice carries over between them even though this app has its own, simpler
// i18n system rather than react-i18next.
const STORAGE_KEY = 'i18nextLng';

export function getStoredLocale(): Locale {
  try {
    const stored = Cookies.get(STORAGE_KEY);
    if (stored === 'ur' || stored === 'en') return stored;
  } catch { /* ignore */ }
  return 'ur';
}

export function setStoredLocale(locale: Locale) {
  try { Cookies.set(STORAGE_KEY, locale, { expires: 365 }); } catch { /* ignore */ }
}

export function getTranslations(locale: Locale) {
  return translations[locale] || en;
}

/**
 * Simple string interpolation: replaces {0}, {1}, etc. with provided args.
 */
export function t(translations: Record<string, string>, key: TranslationKeys, ...args: (string | number)[]): string {
  let text = translations[key] || key;
  args.forEach((arg, i) => {
    text = text.replace(`{${i}}`, String(arg));
  });
  return text;
}

export interface I18nContextValue {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  tr: Record<TranslationKeys, string>;
  t: (key: TranslationKeys, ...args: (string | number)[]) => string;
  dir: 'ltr' | 'rtl';
}

export const I18nContext = createContext<I18nContextValue>({
  locale: 'en',
  setLocale: () => {},
  tr: en,
  t: (key) => key,
  dir: 'ltr',
});

export function useI18n() {
  return useContext(I18nContext);
}

export { type TranslationKeys };
