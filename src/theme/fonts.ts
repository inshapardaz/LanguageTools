import Cookies from 'js-cookie';

// The Urdu font stacks shared with the other Nawishta apps (main-site, library-ui,
// library-editor): 'MehrNastaleeq'/'Mehr Nastaliq Web' are used only if the visitor happens to
// have them installed locally; 'Noto Nastaliq Urdu Variable'/'Noto Nastaliq Urdu' (self-hosted
// via @fontsource-variable/noto-nastaliq-urdu) is the guaranteed fallback everyone gets.
export const URDU_FONT_STACK =
  "'MehrNastaleeq', 'Mehr Nastaliq Web', 'Noto Nastaliq Urdu Variable', 'Noto Nastaliq Urdu', 'Segoe UI', Tahoma, sans-serif";

// Naskh alternative (self-hosted via @fontsource/estedad), matching the other apps' Naskh option.
export const URDU_NASKH_FONT_STACK =
  "'Estedad', 'Segoe UI', Tahoma, 'Noto Naskh Arabic', 'Noto Sans Arabic', sans-serif";

export type UrduFont = 'nastaleeq' | 'naskh';
const URDU_FONT_KEY = 'urduFont';
const DEFAULT_URDU_FONT: UrduFont = 'nastaleeq';

// The Nastaleeq/Naskh choice itself is only picked from the other apps' appearance panel (this
// app has no switcher of its own), but it's the same cookie, so reading it here keeps the Urdu
// font consistent with whichever app the visitor set it from last.
export function getStoredUrduFont(): UrduFont {
  const stored = Cookies.get(URDU_FONT_KEY);
  return stored === 'naskh' ? 'naskh' : DEFAULT_URDU_FONT;
}

export function urduFontStack(font: UrduFont): string {
  return font === 'naskh' ? URDU_NASKH_FONT_STACK : URDU_FONT_STACK;
}
