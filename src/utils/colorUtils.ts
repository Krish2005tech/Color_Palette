export interface RGB { r: number; g: number; b: number }
/** h in degrees 0-360, s and l in percent 0-100. */
export interface HSL { h: number; s: number; l: number }

export const COLOR_FAMILIES = [
  'Red', 'Orange', 'Yellow', 'Green', 'Blue', 'Purple',
  'Pink', 'Brown', 'Black', 'White', 'Gray', 'Multicolor',
] as const;
export type ColorFamily = (typeof COLOR_FAMILIES)[number];

export const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));
export const wrapHue = (h: number) => ((h % 360) + 360) % 360;

/** Accepts "#abc", "abc", "#aabbcc" or "aabbcc". Returns "#AABBCC", or null if it isn't a color. */
export function normalizeHex(input: string): string | null {
  const raw = input.trim().replace(/^#/, '');
  if (/^[0-9a-f]{3}$/i.test(raw)) return `#${[...raw].map((c) => c + c).join('')}`.toUpperCase();
  if (/^[0-9a-f]{6}$/i.test(raw)) return `#${raw}`.toUpperCase();
  return null;
}

export function hexToRgb(hex: string): RGB {
  const n = parseInt((normalizeHex(hex) ?? '#000000').slice(1), 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}

export function rgbToHex({ r, g, b }: RGB): string {
  return `#${[r, g, b]
    .map((v) => clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0'))
    .join('')}`.toUpperCase();
}

export function rgbToHsl({ r, g, b }: RGB): HSL {
  const [R, G, B] = [r / 255, g / 255, b / 255];
  const max = Math.max(R, G, B);
  const min = Math.min(R, G, B);
  const d = max - min;
  const l = (max + min) / 2;
  if (d === 0) return { h: 0, s: 0, l: l * 100 };
  const s = d / (1 - Math.abs(2 * l - 1));
  let h: number;
  if (max === R) h = ((G - B) / d) % 6;
  else if (max === G) h = (B - R) / d + 2;
  else h = (R - G) / d + 4;
  return { h: wrapHue(h * 60), s: s * 100, l: l * 100 };
}

export function hslToRgb({ h, s, l }: HSL): RGB {
  const S = clamp(s, 0, 100) / 100;
  const L = clamp(l, 0, 100) / 100;
  const a = S * Math.min(L, 1 - L);
  const channel = (n: number) => {
    const k = (n + wrapHue(h) / 30) % 12;
    return Math.round(255 * (L - a * Math.max(-1, Math.min(k - 3, 9 - k, 1))));
  };
  return { r: channel(0), g: channel(8), b: channel(4) };
}

export const hexToHsl = (hex: string) => rgbToHsl(hexToRgb(hex));
export const hslToHex = (hsl: HSL) => rgbToHex(hslToRgb(hsl));

export function formatRgb(hex: string) {
  const { r, g, b } = hexToRgb(hex);
  return `rgb(${r}, ${g}, ${b})`;
}

export function formatHsl(hex: string) {
  const { h, s, l } = hexToHsl(hex);
  return `hsl(${Math.round(h) % 360}, ${Math.round(s)}%, ${Math.round(l)}%)`;
}

/** sRGB channel (0-255) to linear light. */
export function toLinear(channel: number) {
  const c = channel / 255;
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

/** OKLab: perceptually even, so distances and averages match what people see. */
export function hexToOklab(hex: string) {
  const { r, g, b } = hexToRgb(hex);
  const [R, G, B] = [toLinear(r), toLinear(g), toLinear(b)];
  const l = Math.cbrt(0.4122214708 * R + 0.5363325363 * G + 0.0514459929 * B);
  const m = Math.cbrt(0.2119034982 * R + 0.6806995451 * G + 0.1073969566 * B);
  const s = Math.cbrt(0.0883024619 * R + 0.2817188376 * G + 0.6299787005 * B);
  return {
    L: 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    a: 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    b: 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  };
}

/** Perceived colorfulness, roughly 0 (gray) to 0.3 (most vivid). */
export function chroma(hex: string) {
  const { a, b } = hexToOklab(hex);
  return Math.hypot(a, b);
}

export function colorDistance(hexA: string, hexB: string) {
  const A = hexToOklab(hexA);
  const B = hexToOklab(hexB);
  return Math.hypot(A.L - B.L, A.a - B.a, A.b - B.b);
}

/** Names the family (or two, for in-between colors like teal) that a color belongs to. */
export function colorFamiliesOf(hex: string): ColorFamily[] {
  const { h, s, l } = hexToHsl(hex);
  const c = chroma(hex);
  if (l >= 94 || (l >= 86 && c < 0.028)) return ['White'];
  if (l <= 9 || (l <= 17 && c < 0.03)) return ['Black'];
  if (c < 0.022) return ['Gray'];
  if (h < 14 || h >= 345) return l >= 68 ? ['Pink'] : l < 28 && s < 45 ? ['Brown', 'Red'] : ['Red'];
  if (h < 42) {
    if (l < 42 || s < 52) return ['Brown'];
    return ['Orange'];
  }
  if (h < 68) {
    if (s < 42) return l < 45 ? ['Green', 'Brown'] : ['Brown'];
    return l < 30 ? ['Green', 'Brown'] : ['Yellow'];
  }
  if (h < 160) return ['Green'];
  if (h < 190) return ['Green', 'Blue'];
  if (h < 246) return ['Blue'];
  if (h < 292) return ['Purple'];
  return l < 32 ? (h >= 325 ? ['Red', 'Purple'] : ['Purple']) : ['Pink'];
}

const NEUTRALS: ColorFamily[] = ['Black', 'White', 'Gray', 'Brown'];

export function paletteFamilies(colors: string[]): ColorFamily[] {
  const found = new Set(colors.flatMap(colorFamiliesOf));
  const hues = new Set(colors.map((c) => colorFamiliesOf(c)[0]).filter((f) => !NEUTRALS.includes(f)));
  if (hues.size >= 4) found.add('Multicolor');
  return COLOR_FAMILIES.filter((f) => found.has(f));
}
