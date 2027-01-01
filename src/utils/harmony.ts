import { chroma, clamp, hexToHsl, hslToHex, wrapHue } from './colorUtils';

export const HARMONIES = {
  complementary: {
    label: 'Complementary',
    offsets: [0, 180],
    note: 'Two hues from opposite sides of the wheel. The strongest contrast of hue, so let one lead and use the other sparingly.',
  },
  analogous: {
    label: 'Analogous',
    offsets: [-30, 0, 30],
    note: 'Neighbors on the wheel, 30° apart. Reads as one family, so separate the colors by lightness.',
  },
  triadic: {
    label: 'Triadic',
    offsets: [0, 120, 240],
    note: 'Three hues spaced 120° apart. Lively and balanced, best with one dominant color and two supports.',
  },
  'split-complementary': {
    label: 'Split complementary',
    offsets: [0, 150, 210],
    note: 'The base plus the two neighbors of its opposite. Keeps the contrast of a complement with less tension.',
  },
  tetradic: {
    label: 'Tetradic',
    offsets: [0, 60, 180, 240],
    note: 'Two complementary pairs forming a rectangle. Rich and varied, and the hardest to balance.',
  },
  monochromatic: {
    label: 'Monochromatic',
    offsets: [0],
    note: 'One hue at five lightness steps. Always cohesive, with hierarchy coming from value alone.',
  },
} as const;
export type Harmony = keyof typeof HARMONIES;
export const HARMONY_KEYS = Object.keys(HARMONIES) as Harmony[];

/** The colors that form a given harmony with the base color. */
export function harmonyColors(baseHex: string, harmony: Harmony): string[] {
  const base = hexToHsl(baseHex);
  if (harmony === 'monochromatic') {
    // Five evenly spaced lightness steps, with the base kept exactly at its nearest step.
    const steps = [18, 36, 54, 72, 90];
    const nearest = steps.reduce((best, l, i) => (Math.abs(l - base.l) < Math.abs(steps[best] - base.l) ? i : best), 0);
    return steps.map((l, i) => (i === nearest ? baseHex : hslToHex({ ...base, l })));
  }
  return HARMONIES[harmony].offsets.map((o) => (o === 0 ? baseHex : hslToHex({ ...base, h: wrapHue(base.h + o) })));
}

type Rng = () => number;
const between = (rng: Rng, min: number, max: number) => min + rng() * (max - min);
const hueGap = (a: number, b: number) => Math.abs(((a - b + 540) % 360) - 180);

/**
 * Replaces the unlocked colors with new ones related by a harmony rule.
 * Hues come from the rule, anchored on the most colorful locked color. Lightness is
 * spread over an even ramp, so the result always has darks, mid-tones and lights.
 */
export function regenerate(
  colors: string[],
  locked: boolean[],
  harmony: Harmony | 'any' = 'any',
  rng: Rng = Math.random,
): string[] {
  const rule = harmony === 'any' ? HARMONY_KEYS[Math.floor(rng() * HARMONY_KEYS.length)] : harmony;
  const lockedColors = colors.filter((_, i) => locked[i]);
  const anchor = [...lockedColors].sort((a, b) => chroma(b) - chroma(a))[0];
  const anchorHue = anchor && chroma(anchor) > 0.02 ? hexToHsl(anchor).h : rng() * 360;
  const slots = HARMONIES[rule].offsets.map((o) => ({ hue: wrapHue(anchorHue + o), uses: 0 }));

  // Locked colors already occupy a hue and a lightness step; don't repeat them.
  const ramp = colors.map((_, i) => 14 + (i * 80) / Math.max(1, colors.length - 1));
  for (const hex of lockedColors) {
    const { h, l } = hexToHsl(hex);
    ramp.splice(ramp.reduce((best, v, i) => (Math.abs(v - l) < Math.abs(ramp[best] - l) ? i : best), 0), 1);
    slots.reduce((best, s) => (hueGap(s.hue, h) < hueGap(best.hue, h) ? s : best)).uses++;
  }

  // Each open position keeps its rank: whatever was darkest stays darkest.
  const open = colors
    .map((hex, i) => ({ i, l: hexToHsl(hex).l }))
    .filter(({ i }) => !locked[i])
    .sort((a, b) => a.l - b.l);
  const intensity = between(rng, 38, 82);
  const jitter = rule === 'monochromatic' ? 4 : 9;

  const result = [...colors];
  open.forEach(({ i }, rank) => {
    const l = clamp(ramp[rank] + between(rng, -5, 5), 8, 96);
    const fewest = Math.min(...slots.map((s) => s.uses));
    const choices = slots.filter((s) => s.uses === fewest);
    const slot = choices[Math.floor(rng() * choices.length)];
    slot.uses++;
    // Very dark and very light colors look heavy at full saturation.
    const edge = 1 - Math.abs(l - 50) / 50;
    const s = clamp(intensity * (0.55 + edge * 0.6) + between(rng, -8, 8), 8, 92);
    result[i] = hslToHex({ h: wrapHue(slot.hue + between(rng, -jitter, jitter)), s, l });
  });
  return result;
}

/** A gentle variation: unlocked colors shift together, so their relationships survive. */
export function nudge(colors: string[], locked: boolean[], rng: Rng = Math.random): string[] {
  const turn = between(rng, 8, 24) * (rng() < 0.5 ? -1 : 1);
  const ds = between(rng, -10, 10);
  return colors.map((hex, i) => {
    if (locked[i]) return hex;
    const { h, s, l } = hexToHsl(hex);
    const isNeutral = chroma(hex) < 0.02;
    return hslToHex({
      h: wrapHue(h + turn + between(rng, -4, 4)),
      s: isNeutral ? s : clamp(s + ds, 5, 95),
      l: clamp(l + between(rng, -4, 4), 4, 97),
    });
  });
}

/** One more color that fits: fills the widest lightness gap, using a harmony of the most vivid color. */
export function suggestAddition(colors: string[], rng: Rng = Math.random): string {
  const lights = [0, ...colors.map((c) => hexToHsl(c).l), 100].sort((a, b) => a - b);
  let gap = 0;
  lights.forEach((l, i) => { if (i < lights.length - 1 && lights[i + 1] - l > lights[gap + 1] - lights[gap]) gap = i; });
  const vivid = hexToHsl([...colors].sort((a, b) => chroma(b) - chroma(a))[0]);
  const offsets = [0, 30, -30, 150, 180, 210];
  return hslToHex({
    h: wrapHue(vivid.h + offsets[Math.floor(rng() * offsets.length)]),
    s: clamp(vivid.s * 0.8, 12, 80),
    l: (lights[gap] + lights[gap + 1]) / 2,
  });
}
