import { COLOR_WORDS, CONCEPTS, type Concept, type Tone } from '../data/keywords';
import type { Palette } from '../data/palettes';
import { chroma, clamp, colorDistance, COLOR_FAMILIES, hexToHsl, hexToOklab, normalizeHex } from './colorUtils';

const STOP_WORDS = new Set(
  `a an the of for with and or in on at to from by is are be it its this that my our your me i we want need
  some something anything color colors colour colours coloured colored palette palettes scheme tone tones shade shades
  little bit touch hint pop lots lot of very really quite more mostly inspired inspiration like feel feels
  feeling feelings vibe vibes look looks looking aesthetic aesthetics style styled theme themed mood design brand branding company project use using`.split(/\s+/),
);
const NEGATIONS = new Set(['without', 'no', 'not', 'except']);

const FIELD_WEIGHTS = { name: 10, aesthetics: 7.5, moods: 7.5, useCases: 7, families: 6, category: 4, description: 2.5 };
type Field = keyof typeof FIELD_WEIGHTS;
const FIELDS = Object.keys(FIELD_WEIGHTS) as Field[];

/** Folds plurals and a few common endings together: "Minimalist" and "minimal" become one word. */
export function stem(word: string) {
  let w = word.toLowerCase();
  if (w === 'grey') return 'gray';
  if (/^\d+s$/.test(w)) return w;
  w = w.replace(/'s?$/, '');
  if (w.length > 4) w = w.replace(/ies$/, 'y').replace(/([^s])s$/, '$1');
  if (w.length > 6) w = w.replace(/(ist|ism)$/, '');
  return w;
}

const words = (text: string) => text.toLowerCase().match(/[a-z0-9']+/g) ?? [];
const stems = (text: string) => words(text).map(stem);

interface Indexed {
  fields: Record<Field, Set<string>>;
  tones: Record<Tone, number>;
}

/** How strongly (0-1) a palette shows each tone, measured from its colors. */
export function toneStrength(colors: string[]): Record<Tone, number> {
  const mean = (values: number[]) => values.reduce((a, b) => a + b, 0) / (values.length || 1);
  const L = mean(colors.map((c) => hexToOklab(c).L));
  const C = mean(colors.map(chroma));
  // Weight hue by colorfulness so near-grays don't get a vote.
  const weight = colors.reduce((sum, c) => sum + chroma(c), 0) || 1;
  const warmShare = colors.reduce((sum, c) => {
    const { h } = hexToHsl(c);
    return sum + (h < 70 || h > 325 ? chroma(c) : 0);
  }, 0) / weight;
  const enoughColor = clamp(C / 0.03, 0, 1);
  return {
    dark: clamp((0.56 - L) / 0.16, 0, 1),
    light: clamp((L - 0.72) / 0.12, 0, 1),
    warm: clamp((warmShare - 0.55) / 0.35, 0, 1) * enoughColor,
    cool: clamp((0.45 - warmShare) / 0.35, 0, 1) * enoughColor,
    muted: clamp((0.085 - C) / 0.05, 0, 1),
    vivid: clamp((C - 0.1) / 0.06, 0, 1),
  };
}

const cache = new WeakMap<Palette, Indexed>();
function indexOf(p: Palette): Indexed {
  let entry = cache.get(p);
  if (!entry) {
    entry = {
      fields: {
        name: new Set(stems(p.name)),
        aesthetics: new Set(stems(p.aesthetics.join(' '))),
        moods: new Set(stems(p.moods.join(' '))),
        useCases: new Set(stems(p.useCases.join(' '))),
        families: new Set(stems(p.colorFamilies.join(' '))),
        category: new Set(stems(p.category)),
        description: new Set(stems(p.description)),
      },
      tones: toneStrength(p.colors),
    };
    cache.set(p, entry);
  }
  return entry;
}

const conceptByWord = new Map<string, Concept[]>();
for (const [key, concept] of Object.entries(CONCEPTS)) {
  for (const word of new Set([key, ...concept.words].map(stem))) {
    conceptByWord.set(word, [...(conceptByWord.get(word) ?? []), concept]);
  }
}
const colorByWord = new Map(Object.entries(COLOR_WORDS).map(([w, hex]) => [stem(w), hex]));
const familyStems = new Set(COLOR_FAMILIES.map(stem));

const hexOf = (word: string) => (word.startsWith('#') ? normalizeHex(word) : null);

/** 1 at a perfect match, falling to 0 once colors stop looking related. */
const closeness = (hex: string, colors: string[]) =>
  clamp(1 - Math.min(...colors.map((c) => colorDistance(hex, c))) / 0.1, 0, 1);

/** How well one query word describes one palette. */
function scoreWord(word: string, p: Palette): number {
  const hex = hexOf(word);
  if (hex) return 12 * closeness(hex, p.colors);

  const { fields, tones } = indexOf(p);
  const evidence: number[] = [];
  for (const field of FIELDS) {
    if (fields[field].has(word)) evidence.push(FIELD_WEIGHTS[field]);
    else if (word.length >= 3 && [...fields[field]].some((w) => w.startsWith(word))) {
      evidence.push(FIELD_WEIGHTS[field] * 0.6);
    }
  }
  for (const c of conceptByWord.get(word) ?? []) {
    // Earlier moods in a concept are closer in meaning.
    c.moods?.forEach((m, i) => { if (p.moods.includes(m)) evidence.push(i === 0 ? 5 : 3.5); });
    for (const tag of c.tags ?? []) {
      const parts = stems(tag);
      if (parts.every((t) => fields.aesthetics.has(t) || fields.useCases.has(t) || fields.name.has(t))) evidence.push(5);
    }
    if (c.tone && tones[c.tone] > 0) evidence.push(7 * tones[c.tone]);
  }
  const named = colorByWord.get(word);
  if (named) {
    const near = closeness(named, p.colors);
    if (near > 0.3) evidence.push(8 * near);
  }
  if (!evidence.length) return 0;
  // The best piece of evidence counts in full; the rest corroborate it.
  const best = Math.max(...evidence);
  return best + 0.2 * (evidence.reduce((a, b) => a + b, 0) - best);
}

function editDistance(a: string, b: string) {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) {
      next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    row = next;
  }
  return row[b.length];
}

/** Nearest known word for a likely typo, or null. */
function correct(word: string, palettes: Palette[]): string | null {
  if (word.length < 5) return null;
  const vocabulary = new Set([...conceptByWord.keys(), ...colorByWord.keys(), ...familyStems]);
  for (const p of palettes) for (const f of FIELDS) if (f !== 'description') indexOf(p).fields[f].forEach((w) => vocabulary.add(w));
  let best: string | null = null;
  let bestDistance = word.length >= 8 ? 2.5 : 1.5;
  for (const candidate of vocabulary) {
    if (candidate.length < 4 || Math.abs(candidate.length - word.length) > 2) continue;
    const d = editDistance(word, candidate);
    if (d < bestDistance) [best, bestDistance] = [candidate, d];
  }
  return best;
}

export interface SearchOutcome {
  /** Best match first. */
  results: Palette[];
  /** Words that were understood, as typed (or as corrected). */
  understood: string[];
  excluded: string[];
  /** Words nothing in the collection relates to. */
  ignored: string[];
}

export function searchPalettes(palettes: Palette[], query: string): SearchOutcome {
  const outcome: SearchOutcome = { results: palettes, understood: [], excluded: [], ignored: [] };
  const tokens = query.toLowerCase().match(/#[0-9a-f]{3,6}\b|[a-z0-9']+/g) ?? [];
  if (!tokens.length) return outcome;

  const wanted = new Map<string, string>();
  const unwanted = new Map<string, string>();
  let negate = false;
  for (const token of tokens) {
    if (NEGATIONS.has(token)) { negate = true; continue; }
    if (STOP_WORDS.has(token)) continue;
    (negate ? unwanted : wanted).set(hexOf(token) ?? stem(token), token);
    negate = false;
  }

  const terms: { scores: number[]; weight: number }[] = [];
  for (const [word, typed] of wanted) {
    let scores = palettes.map((p) => scoreWord(word, p));
    let shown = typed;
    if (!scores.some(Boolean) && !word.startsWith('#')) {
      const fixed = correct(word, palettes);
      if (fixed) {
        scores = palettes.map((p) => scoreWord(fixed, p));
        shown = fixed;
      }
    }
    const hits = scores.filter(Boolean).length;
    if (!hits) { outcome.ignored.push(typed); continue; }
    outcome.understood.push(shown);
    // Rare words ("perfume") say more about intent than common ones ("brand").
    terms.push({ scores, weight: 1 + 0.35 * Math.log(palettes.length / hits) });
  }

  const banned = (p: Palette) =>
    [...unwanted.keys()].some((word) => {
      const { fields } = indexOf(p);
      const named = colorByWord.get(word);
      if (named && !familyStems.has(word)) return closeness(named, p.colors) > 0.4;
      const tone = conceptByWord.get(word)?.find((c) => c.tone)?.tone;
      return fields.families.has(word) || fields.moods.has(word) || fields.aesthetics.has(word)
        || (!familyStems.has(word) && tone !== undefined && indexOf(p).tones[tone] > 0.5);
    });
  outcome.excluded = [...unwanted.values()];

  if (!terms.length) {
    // Only exclusions, or only filler words: everything that isn't excluded.
    // Words we looked for and couldn't relate to anything mean no results.
    outcome.results = outcome.ignored.length ? [] : palettes.filter((p) => !banned(p));
    return outcome;
  }

  const phrase = words(query).join(' ');
  const scored = palettes
    .map((palette, i) => {
      let sum = 0;
      let matched = 0;
      for (const t of terms) {
        sum += t.scores[i] * t.weight;
        // A faint hit only partly satisfies a word.
        matched += clamp(t.scores[i] / 4, 0, 1);
      }
      const coverage = matched / terms.length;
      const name = words(palette.name).join(' ');
      const nameBonus = name === phrase ? 60 : ` ${phrase} `.includes(` ${name} `) ? 20 : 0;
      return { palette, coverage, score: sum * coverage ** 2 + nameBonus };
    })
    .filter((r) => r.score > 0 && !banned(r.palette))
    .sort((a, b) => b.score - a.score);

  // Trim the long tail: weak matches, and ones that miss most of what was asked when others don't.
  if (!scored.length) return { ...outcome, results: [] };
  const reference = scored[Math.min(2, scored.length - 1)];
  outcome.results = scored
    .filter((r) => r.score >= reference.score * 0.25 && r.coverage >= Math.min(reference.coverage, 1) * 0.45)
    .map((r) => r.palette);
  return outcome;
}
