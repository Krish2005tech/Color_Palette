import { chroma, hexToOklab } from './colorUtils';
import { contrastRatio } from './contrast';

export interface Roles {
  primary: string;
  secondary: string;
  accent: string;
  background: string;
  text: string;
}
export interface RoleEntry { role: string; hex: string }

export const isDarkPalette = (colors: string[]) =>
  colors.reduce((sum, c) => sum + hexToOklab(c).L, 0) / colors.length < 0.5;

/** Index of the color that suits a page background: the darkest in dark palettes, else the lightest. */
export function suggestedBackground(colors: string[]) {
  const light = colors.map((c) => hexToOklab(c).L);
  return light.indexOf(isDarkPalette(colors) ? Math.min(...light) : Math.max(...light));
}

/** Gives every color in the palette exactly one job. Colors past the fifth become extra-1, extra-2... */
export function roleEntries(colors: string[], backgroundIndex = suggestedBackground(colors)): RoleEntry[] {
  const background = colors[backgroundIndex];
  const rest = colors.filter((_, i) => i !== backgroundIndex);
  const take = (score: (c: string) => number) => {
    if (!rest.length) return undefined;
    const scores = rest.map(score);
    return rest.splice(scores.indexOf(Math.max(...scores)), 1)[0];
  };
  const text = take((c) => contrastRatio(c, background));
  // A primary has to be both colorful and visible against the page.
  const primary = take((c) => chroma(c) * 3 + Math.min(contrastRatio(c, background), 4.5) / 4.5);
  const accent = take(chroma);
  const secondary = take((c) => contrastRatio(c, background));
  const entries = [
    { role: 'primary', hex: primary },
    { role: 'secondary', hex: secondary },
    { role: 'accent', hex: accent },
    { role: 'background', hex: background },
    { role: 'text', hex: text },
    ...rest.map((hex, i) => ({ role: `extra-${i + 1}`, hex })),
  ];
  return entries.filter((e): e is RoleEntry => Boolean(e.hex));
}

/** Same roles, with gaps filled for palettes that have fewer than five colors. */
export function assignRoles(colors: string[], backgroundIndex?: number): Roles {
  const found = Object.fromEntries(roleEntries(colors, backgroundIndex).map((e) => [e.role, e.hex]));
  const text = found.text ?? found.background;
  const primary = found.primary ?? text;
  const accent = found.accent ?? primary;
  return { background: found.background, text, primary, accent, secondary: found.secondary ?? accent };
}
