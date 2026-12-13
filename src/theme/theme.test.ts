import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import Cookies from 'js-cookie';
import { DEFAULT_ACCENT, isValidAccent, makeAccentPalette } from './accent';
import { DEFAULT_THEME, THEMES, forcedColorScheme, getStoredTheme, isThemeName, setStoredTheme } from './index';

// This project's unit tests run in plain Node (no jsdom), so js-cookie — which reads/writes
// `document.cookie` — needs a minimal fake document to work against.
function createFakeDocument() {
  const jar: Record<string, string> = {};
  return {
    get cookie() {
      return Object.entries(jar).map(([k, v]) => `${k}=${v}`).join('; ');
    },
    set cookie(value: string) {
      const [pair, ...attrs] = value.split(';');
      const eq = pair.indexOf('=');
      const key = pair.slice(0, eq).trim();
      if (attrs.some((attr) => attr.includes('1970'))) {
        delete jar[key];
      } else {
        jar[key] = pair.slice(eq + 1);
      }
    },
  };
}

describe('makeAccentPalette', () => {
  it('returns ten shades with the accent itself at the primary shade (index 6)', () => {
    const palette = makeAccentPalette('#1c7ed6');
    expect(palette).toHaveLength(10);
    expect(palette[6]).toBe('#1c7ed6');
  });

  it('falls back to the default accent for invalid values', () => {
    expect(isValidAccent('blue')).toBe(false);
    expect(makeAccentPalette('blue')[6]).toBe(DEFAULT_ACCENT);
  });
});

describe('themes', () => {
  beforeEach(() => {
    vi.stubGlobal('document', createFakeDocument());
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('knows the five themes and rejects anything else', () => {
    expect(THEMES).toEqual(['nawishta', 'white', 'dark', 'sunny', 'solarised']);
    expect(isThemeName('white')).toBe(true);
    expect(isThemeName('neon')).toBe(false);
  });

  it('pins the colour scheme only for the four vajehyab-derived themes', () => {
    expect(forcedColorScheme('nawishta')).toBeUndefined();
    expect(forcedColorScheme('white')).toBe('light');
    expect(forcedColorScheme('dark')).toBe('dark');
    expect(forcedColorScheme('sunny')).toBe('light');
    expect(forcedColorScheme('solarised')).toBe('dark');
  });

  it('falls back to the default theme when the cookie is unset or holds junk', () => {
    expect(getStoredTheme()).toBe(DEFAULT_THEME);
    Cookies.set('uiTheme', 'neon');
    expect(getStoredTheme()).toBe(DEFAULT_THEME);
    setStoredTheme('dark');
    expect(getStoredTheme()).toBe('dark');
  });
});
