import { describe, expect, it } from 'vitest';
import { MOODS } from '../src/data/moods';
import { CATEGORIES, FEATURED_IDS, PALETTES, PALETTE_BY_ID } from '../src/data/palettes';
import { colorDistance, COLOR_FAMILIES, formatHsl, formatRgb, hexToHsl, hslToHex, normalizeHex } from '../src/utils/colorUtils';
import { contrastRatio, formatRatio, readableOn, wcagResults } from '../src/utils/contrast';
import { toCss, toHexList, toJson, toTailwind } from '../src/utils/export';
import { HARMONY_KEYS, harmonyColors, nudge, regenerate, suggestAddition } from '../src/utils/harmony';
import { roleEntries } from '../src/utils/roles';
import { searchPalettes } from '../src/utils/search';

const seeded = (seed: number) => () => {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
};
const isHex = /^#[0-9A-F]{6}$/;

describe('collection', () => {
  it('has 100-150 complete, unique palettes', () => {
    expect(PALETTES.length).toBeGreaterThanOrEqual(100);
    expect(PALETTES.length).toBeLessThanOrEqual(150);
    expect(PALETTE_BY_ID.size).toBe(PALETTES.length);
    for (const p of PALETTES) {
      expect(p.colors, p.name).toHaveLength(5);
      expect(new Set(p.colors).size, p.name).toBe(5);
      p.colors.forEach((c) => expect(c, p.name).toMatch(isHex));
      for (const list of [p.moods, p.aesthetics, p.useCases, p.colorFamilies]) expect(list.length, p.name).toBeGreaterThan(0);
      expect(p.description.length, p.name).toBeGreaterThan(20);
    }
  });

  it('contains every palette named in the brief', () => {
    const required = `Scandinavian Minimal|Warm Minimalism|Monochrome|Modern Neutral|Soft Architecture|Editorial White|Minimal Earth|Royal Burgundy|Champagne Gold|Midnight Luxury|Emerald Elegance|Black and Gold|Deep Wine|Modern Opulence|Forest Floor|Desert Dunes|Ocean Depths|Autumn Leaves|Botanical Garden|Moss and Stone|Coastal Morning|Mountain Mist|Terracotta Dreams|Cotton Candy|Lavender Fields|Peach Sorbet|Soft Sakura|Baby Blue|Pastel Sunrise|Powder Room|Dark Academia|Gothic Romance|Midnight City|Dark Forest|Vintage Noir|Cyberpunk Night|Obsidian|Deep Ocean|70s Retro|80s Synthwave|Vintage Posters|Retro Diner|Old Film|Analog Memories|Vintage Newspaper|Digital Future|Electric Blue|Neon Interface|Modern SaaS|Cybernetic|Tech Minimal|Digital Lavender|Autumn Coffee|Cinnamon Latte|Warm Sunset|Rustic Kitchen|Fireside|Honey and Cream|Earthy Interior|Tropical Punch|Festival|Pop Art|Electric Summer|Candy Shop|Neon Playground|Color Explosion|Corporate Blue|Fintech Modern|Creative Agency|Healthcare Calm|Consulting Premium|Modern Finance|Editorial Business`.split('|');
    const names = new Set(PALETTES.map((p) => p.name));
    expect(required.filter((n) => !names.has(n))).toEqual([]);
  });

  it('has no near-duplicate palettes', () => {
    const oneWay = (a: string[], b: string[]) => a.reduce((s, c) => s + Math.min(...b.map((d) => colorDistance(c, d))), 0) / a.length;
    const close: string[] = [];
    PALETTES.forEach((a, i) => PALETTES.slice(i + 1).forEach((b) => {
      const d = Math.max(oneWay(a.colors, b.colors), oneWay(b.colors, a.colors));
      if (d < 0.03) close.push(`${a.name} ~ ${b.name} ${d.toFixed(3)}`);
    }));
    expect(close).toEqual([]);
  });

  it('gives every mood, family and category something to show', () => {
    for (const m of MOODS) expect(PALETTES.filter((p) => p.moods.includes(m)).length, m).toBeGreaterThanOrEqual(5);
    for (const f of COLOR_FAMILIES) expect(PALETTES.filter((p) => p.colorFamilies.includes(f)).length, f).toBeGreaterThanOrEqual(5);
    for (const c of CATEGORIES) expect(PALETTES.some((p) => p.category === c), c).toBe(true);
    expect(FEATURED_IDS.filter((id) => !PALETTE_BY_ID.has(id))).toEqual([]);
  });
});

describe('color conversion', () => {
  it('matches known values', () => {
    expect(formatRgb('#243B53')).toBe('rgb(36, 59, 83)');
    expect(formatHsl('#FF0000')).toBe('hsl(0, 100%, 50%)');
    expect(formatHsl('#008080')).toBe('hsl(180, 100%, 25%)');
    expect(formatHsl('#663399')).toBe('hsl(270, 50%, 40%)');
    expect(formatHsl('#FFFFFF')).toBe('hsl(0, 0%, 100%)');
    expect(normalizeHex('abc')).toBe('#AABBCC');
    expect(normalizeHex('#12345')).toBeNull();
  });
  it('round-trips every collection color and a grid of RGB space', () => {
    PALETTES.flatMap((p) => p.colors).forEach((c) => expect(hslToHex(hexToHsl(c))).toBe(c));
    for (let n = 0; n < 0xffffff; n += 65521) {
      const hex = `#${n.toString(16).padStart(6, '0')}`.toUpperCase();
      expect(hslToHex(hexToHsl(hex))).toBe(hex);
    }
  });
});

describe('contrast', () => {
  it('follows WCAG', () => {
    expect(contrastRatio('#000000', '#FFFFFF')).toBeCloseTo(21, 5);
    expect(contrastRatio('#FFFFFF', '#FFFFFF')).toBe(1);
    expect(contrastRatio('#767676', '#FFFFFF')).toBeCloseTo(4.54, 2);
    expect(wcagResults(contrastRatio('#777777', '#FFFFFF')).aaNormal).toBe(false);
    expect(formatRatio(4.499)).toBe('4.49:1');
    PALETTES.flatMap((p) => p.colors).forEach((c) => expect(contrastRatio(readableOn(c), c)).toBeGreaterThan(4.3));
  });
});

describe('harmony', () => {
  const hues = (h: Parameters<typeof harmonyColors>[1]) => harmonyColors('#FF0000', h).map((c) => Math.round(hexToHsl(c).h));
  it('uses the right angles', () => {
    expect(hues('complementary')).toEqual([0, 180]);
    expect(hues('analogous')).toEqual([330, 0, 30]);
    expect(hues('triadic')).toEqual([0, 120, 240]);
    expect(hues('split-complementary')).toEqual([0, 150, 210]);
    expect(hues('tetradic')).toEqual([0, 60, 180, 240]);
    expect(harmonyColors('#336699', 'monochromatic')).toContain('#336699');
  });
  it('keeps locked colors and always returns valid colors', () => {
    const base = PALETTES[20].colors;
    for (const rule of [...HARMONY_KEYS, 'any' as const]) {
      for (let s = 1; s < 60; s++) {
        const locked = base.map((_, i) => (s >> i) % 2 === 1);
        for (const out of [regenerate(base, locked, rule, seeded(s)), nudge(base, locked, seeded(s))]) {
          expect(out).toHaveLength(5);
          out.forEach((c, i) => { expect(c).toMatch(isHex); if (locked[i]) expect(c).toBe(base[i]); });
        }
      }
    }
    expect(regenerate(['#123456', '#abcdef'], [true, true])).toEqual(['#123456', '#abcdef']);
    expect(suggestAddition(base)).toMatch(isHex);
  });
  it('places regenerated hues on the rule', () => {
    const out = regenerate(['#CC3333', '#222222', '#777777', '#DDDDDD'], [true, false, false, false], 'complementary', seeded(9));
    out.slice(1).forEach((c) => {
      const h = hexToHsl(c).h;
      expect(Math.min(...[0, 180, 360].map((t) => Math.abs(h - t)))).toBeLessThan(14);
    });
  });
});

describe('export', () => {
  const p = PALETTE_BY_ID.get('ocean-depths')!;
  it('uses every color once in each format', async () => {
    for (const q of PALETTES) expect(roleEntries(q.colors).map((e) => e.hex).sort()).toEqual([...q.colors].sort());
    for (const n of [2, 3, 4]) expect(roleEntries(p.colors.slice(0, n))).toHaveLength(n);
    expect(roleEntries([...p.colors, '#FF0000', '#00FF00']).at(-1)!.role).toBe('extra-2');
    expect(toCss(p).match(/--color-[a-z]+: #[0-9A-F]{6};/g)).toHaveLength(5);
    expect(JSON.parse(toJson(p)).colors).toHaveLength(5);
    expect(toHexList(p).trim().split('\n')).toEqual(p.colors);
    const config = await import(/* @vite-ignore */ `data:text/javascript,${encodeURIComponent(toTailwind(p))}`);
    expect(Object.keys(config.default.theme.extend.colors)).toHaveLength(5);
  });
});

describe('search', () => {
  const find = (q: string) => searchPalettes(PALETTES, q).results;
  const top = (q: string, n = 8) => find(q).slice(0, n).map((p) => p.id);

  it('ranks sensible palettes first', () => {
    expect(top('Dark Academia', 1)).toEqual(['dark-academia']);
    expect(top('Retro 80s aesthetic', 1)).toEqual(['80s-synthwave']);
    expect(top('Calm ocean inspired colors', 3)).toContain('ocean-depths');
    expect(top('Colors for a coffee shop', 3)).toEqual(expect.arrayContaining(['autumn-coffee', 'cinnamon-latte']));
    expect(top('Minimal website with beige', 3)).toContain('warm-minimalism');
    expect(top('Cyberpunk', 1)).toEqual(['cyberpunk-night']);
    expect(top('cyberpnuk', 1)).toEqual(['cyberpunk-night']);
    find('Dark colors with a little red').slice(0, 6).forEach((p) => expect(p.colorFamilies, p.name).toContain('Red'));
    find('Colors for a luxury perfume brand').slice(0, 4).forEach((p) => expect(p.useCases, p.name).toContain('Perfume packaging'));
  });
  it('narrows, excludes, matches hex and admits defeat', () => {
    for (const q of ['Luxury', 'Earthy', 'Retro', 'Soft romantic wedding']) expect(find(q).length, q).toBeLessThan(60);
    find('vintage without red').forEach((p) => expect(p.colorFamilies).not.toContain('Red'));
    expect(top('#0A4157', 1)).toEqual(['ocean-depths']);
    expect(find('qqqzzz')).toEqual([]);
    expect(find('')).toHaveLength(PALETTES.length);
  });
});
