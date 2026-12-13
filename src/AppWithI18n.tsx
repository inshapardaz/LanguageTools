import { useState, useMemo, useCallback, useEffect } from 'react';
import { MantineProvider, DirectionProvider, type MantineThemeOverride } from '@mantine/core';
import { Notifications } from '@mantine/notifications';
import { I18nContext, getStoredLocale, setStoredLocale, getTranslations, t as tFn, type Locale, type TranslationKeys } from './i18n';
import App from './App';
import { AuthProvider } from './auth';
import { createAppTheme, forcedColorScheme, getStoredTheme, setStoredTheme, type ThemeName } from './theme';
import { getStoredUrduFont, urduFontStack } from './theme/fonts';

import '@mantine/core/styles.css';
import '@mantine/notifications/styles.css';
import '@mantine/dropzone/styles.css';
import './styles/appearance.css';

const SYSTEM_FONT = "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif";

// `fontWithUrdu` builds the Mantine font stack for the given Urdu font choice (Nastaleeq or
// Naskh, set from the other apps' appearance panel — see theme/fonts.ts). Neither Urdu stack has
// Latin glyphs, so listing it ahead of Open Sans only affects Arabic/Urdu text — Latin text falls
// through to Open Sans either way.
const fontWithUrdu = (urduFont: ReturnType<typeof getStoredUrduFont>) =>
  `${urduFontStack(urduFont)}, 'Open Sans Variable', 'Open Sans', ${SYSTEM_FONT}`;

// Theme for English/default (LTR)
const baseEnFor = (urduFont: ReturnType<typeof getStoredUrduFont>): MantineThemeOverride => ({
  fontFamily: fontWithUrdu(urduFont),
  fontFamilyMonospace: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
  headings: { fontFamily: fontWithUrdu(urduFont) },
});

// Theme for Urdu (RTL) — same font stack
const baseUrFor = (urduFont: ReturnType<typeof getStoredUrduFont>): MantineThemeOverride => ({
  fontFamily: fontWithUrdu(urduFont),
  fontFamilyMonospace: `${urduFontStack(urduFont)}, ui-monospace, monospace`,
  headings: { fontFamily: fontWithUrdu(urduFont) },
  fontSizes: {
    xs: '0.8rem',
    sm: '0.95rem',
    md: '1.05rem',
    lg: '1.15rem',
    xl: '1.3rem',
  },
  lineHeights: {
    xs: '1.6',
    sm: '1.7',
    md: '1.8',
    lg: '1.9',
    xl: '2.0',
  },
});

export default function AppWithI18n() {
  const [locale, setLocaleState] = useState<Locale>(getStoredLocale);
  const [themeName, setThemeNameState] = useState<ThemeName>(getStoredTheme);
  // Read once on load, same as theme/locale — there's no switcher for this in this app, only in
  // the others' appearance panel, so it doesn't need to react to changes after mount.
  const [urduFont] = useState(getStoredUrduFont);

  const setLocale = useCallback((newLocale: Locale) => {
    setLocaleState(newLocale);
    setStoredLocale(newLocale);
  }, []);

  const setThemeName = useCallback((name: ThemeName) => {
    setThemeNameState(name);
    setStoredTheme(name);
  }, []);

  // The palette (see styles/appearance.css) is an attribute on <html>
  useEffect(() => {
    document.documentElement.setAttribute('data-nw-theme', themeName);
  }, [themeName]);

  const dir: 'ltr' | 'rtl' = locale === 'ur' ? 'rtl' : 'ltr';

  // DirectionProvider's `initialDirection` prop only feeds its own React context — it doesn't
  // touch the DOM. Mantine menus/popovers render into a portal appended to <body>, outside the
  // `dir={dir}` div below, so without this they'd always compute as ltr (wrong icon/text order
  // and alignment in RTL) regardless of the app's own locale.
  useEffect(() => {
    document.documentElement.setAttribute('dir', dir);
  }, [dir]);

  const tr = useMemo(() => getTranslations(locale), [locale]);
  const t = useCallback((key: TranslationKeys, ...args: (string | number)[]) => tFn(tr, key, ...args), [tr]);

  useEffect(() => {
    document.title = `${t('appTitle')} - ${t('appSubtitle')}`;
  }, [t]);

  const theme = useMemo(
    () => createAppTheme(themeName, locale === 'ur' ? baseUrFor(urduFont) : baseEnFor(urduFont)),
    [themeName, locale, urduFont],
  );

  const i18nValue = useMemo(() => ({ locale, setLocale, tr, t, dir }), [locale, setLocale, tr, t, dir]);

  return (
    <I18nContext.Provider value={i18nValue}>
      <DirectionProvider initialDirection={dir} detectDirection={false}>
        <MantineProvider theme={theme} defaultColorScheme="auto" forceColorScheme={forcedColorScheme(themeName)}>
          <Notifications position={dir === 'rtl' ? 'top-left' : 'top-right'} />
          <div dir={dir} style={{ fontFamily: fontWithUrdu(urduFont), height: '100%' }}>
            <AuthProvider>
              <App theme={themeName} onThemeChange={setThemeName} />
            </AuthProvider>
          </div>
        </MantineProvider>
      </DirectionProvider>
    </I18nContext.Provider>
  );
}
