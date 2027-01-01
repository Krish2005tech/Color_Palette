import { hexToRgb } from './colorUtils';

/** WCAG 2.x relative luminance. */
export function relativeLuminance(hex: string): number {
  const { r, g, b } = hexToRgb(hex);
  const linear = (v: number) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b);
}

/** WCAG contrast ratio, from 1 (identical) to 21 (black on white). */
export function contrastRatio(a: string, b: string): number {
  const [la, lb] = [relativeLuminance(a), relativeLuminance(b)];
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

/** Rounds down, so a 4.499 never reads as a passing 4.5. */
export const formatRatio = (ratio: number) => `${(Math.floor(ratio * 100 + 1e-9) / 100).toFixed(2)}:1`;

export const wcagResults = (ratio: number) => ({
  aaNormal: ratio >= 4.5,
  aaLarge: ratio >= 3,
  aaaNormal: ratio >= 7,
  aaaLarge: ratio >= 4.5,
});

/** Near-black or white, whichever is easier to read on the given color. */
export const readableOn = (background: string) =>
  contrastRatio('#111111', background) >= contrastRatio('#FFFFFF', background) ? '#111111' : '#FFFFFF';

/** The most legible of the candidates, or black/white if none reaches AA. */
export function legibleFrom(background: string, candidates: string[]) {
  const best = [...candidates].sort(
    (a, b) => contrastRatio(b, background) - contrastRatio(a, background),
  )[0];
  return best && contrastRatio(best, background) >= 4.5 ? best : readableOn(background);
}
