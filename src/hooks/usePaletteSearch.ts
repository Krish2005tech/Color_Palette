import { useMemo } from 'react';
import { MOODS } from '../data/moods';
import { CATEGORIES, FEATURED_IDS, PALETTES, type Palette } from '../data/palettes';
import { COLOR_FAMILIES } from '../utils/colorUtils';
import { searchPalettes } from '../utils/search';

export const SORTS = ['featured', 'az', 'newest', 'random'] as const;
export type Sort = (typeof SORTS)[number];

export interface Filters {
  query: string;
  category: string | null;
  moods: string[];
  families: string[];
  favoritesOnly: boolean;
  /** null means the default: best match while searching, otherwise featured. */
  sort: Sort | null;
  seed: number;
}

const featuredRank = new Map(FEATURED_IDS.map((id, i) => [id, i]));
const position = new Map(PALETTES.map((p, i) => [p.id, i]));

/** Stable pseudo-random order for a seed, so results don't reshuffle on every render. */
function shuffleKey(id: string, seed: number) {
  let h = seed | 0;
  for (const ch of id) h = Math.imul(h ^ ch.charCodeAt(0), 2654435761);
  return (h ^ (h >>> 15)) >>> 0;
}

function sortPalettes(list: Palette[], sort: Sort, seed: number) {
  const out = [...list];
  if (sort === 'az') return out.sort((a, b) => a.name.localeCompare(b.name));
  // The dataset is append-only, so later entries are newer.
  if (sort === 'newest') return out.sort((a, b) => position.get(b.id)! - position.get(a.id)!);
  if (sort === 'random') return out.sort((a, b) => shuffleKey(a.id, seed) - shuffleKey(b.id, seed));
  return out.sort((a, b) =>
    (featuredRank.get(a.id) ?? 99) - (featuredRank.get(b.id) ?? 99) || position.get(a.id)! - position.get(b.id)!);
}

/** Every filter narrows: a palette must satisfy all of them at once. */
export function usePaletteSearch(filters: Filters, favoriteIds: string[]) {
  const { query, category, moods, families, favoritesOnly, sort, seed } = filters;
  const moodKey = moods.join();
  const familyKey = families.join();

  return useMemo(() => {
    const search = searchPalettes(PALETTES, query);
    const favorites = new Set(favoriteIds);
    const inCategory = (p: Palette) => !category || p.category === category;
    const rest = search.results.filter((p) =>
      moods.every((m) => (p.moods as string[]).includes(m))
      && families.every((f) => (p.colorFamilies as string[]).includes(f))
      && (!favoritesOnly || favorites.has(p.id)));
    const matches = rest.filter(inCategory);

    // How many palettes you'd see after also picking each option.
    const count = (test: (p: Palette) => boolean, from = matches) => from.filter(test).length;
    return {
      search,
      results: sort || !query.trim() ? sortPalettes(matches, sort ?? 'featured', seed) : matches,
      counts: {
        all: rest.length,
        categories: Object.fromEntries(CATEGORIES.map((c) => [c, count((p) => p.category === c, rest)])),
        moods: Object.fromEntries(MOODS.map((m) => [m, count((p) => p.moods.includes(m))])),
        families: Object.fromEntries(COLOR_FAMILIES.map((f) => [f, count((p) => p.colorFamilies.includes(f))])),
      } as { all: number; categories: Record<string, number>; moods: Record<string, number>; families: Record<string, number> },
    };
    // moodKey and familyKey stand in for the arrays, which are new on every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query, category, moodKey, familyKey, favoritesOnly, sort, seed, favoriteIds]);
}
