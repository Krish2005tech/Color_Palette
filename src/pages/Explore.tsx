import { Shuffle, SlidersHorizontal, X } from 'lucide-react';
import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { EmptyState } from '../components/EmptyState';
import { FilterPanel } from '../components/FilterPanel';
import { PaletteGrid } from '../components/PaletteCard';
import { SearchBar } from '../components/SearchBar';
import { MOODS } from '../data/moods';
import { CATEGORIES, categoryId, PALETTES } from '../data/palettes';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useFavorites } from '../hooks/useFavorites';
import { SORTS, usePaletteSearch, type Filters, type Sort } from '../hooks/usePaletteSearch';
import { COLOR_FAMILIES } from '../utils/colorUtils';

const SORT_LABELS: Record<Sort, string> = { featured: 'Featured', az: 'Alphabetical', newest: 'Newest', random: 'Random' };
const SUGGESTIONS = ['Something warm and premium', 'Calm ocean', 'Retro 80s', 'Minimal with beige', 'Soft romantic wedding'];

/** The URL holds every filter, so any view can be bookmarked or shared. */
function readFilters(params: URLSearchParams): Filters {
  const list = (key: string, allowed: readonly string[]) =>
    [...new Set((params.get(key) ?? '').split(',').map((v) => allowed.find((a) => a.toLowerCase() === v.toLowerCase())))].filter((v): v is string => !!v);
  const sort = params.get('sort') as Sort | null;
  return {
    query: params.get('q') ?? '',
    category: CATEGORIES.find((c) => categoryId(c) === params.get('category')) ?? null,
    moods: list('mood', MOODS),
    families: list('color', COLOR_FAMILIES),
    favoritesOnly: params.get('favorites') === '1',
    sort: sort && SORTS.includes(sort) ? sort : null,
    seed: Number(params.get('seed')) || 1,
  };
}

export function Explore() {
  useDocumentTitle('Explore palettes');
  const [params, setParams] = useSearchParams();
  const [showFilters, setShowFilters] = useState(false);
  const favorites = useFavorites();
  const filters = readFilters(params);
  const { results, counts, search } = usePaletteSearch(filters, favorites.ids);
  const searching = filters.query.trim() !== '';

  // Build on the live URL rather than this render's copy: with quick clicks, the render can be a step behind.
  const update = (changes: Record<string, string | null>) => {
    const next = new URLSearchParams(window.location.search);
    for (const [key, value] of Object.entries(changes)) value ? next.set(key, value) : next.delete(key);
    setParams(next, { replace: true, preventScrollReset: true });
  };

  const toggle = (key: 'mood' | 'color', value: string) => {
    const live = readFilters(new URLSearchParams(window.location.search));
    const current = key === 'mood' ? live.moods : live.families;
    update({ [key]: (current.includes(value) ? current.filter((v) => v !== value) : [...current, value]).join(',') });
  };
  const sortBy = (sort: string) => update({ sort: sort || null, seed: sort === 'random' ? String(1 + Math.floor(Math.random() * 1e6)) : null });
  const clearFilters = { category: null, mood: null, color: null, favorites: null };

  const active = [
    ...(filters.favoritesOnly ? [{ label: 'Favorites only', remove: () => update({ favorites: null }) }] : []),
    ...(filters.category ? [{ label: filters.category, remove: () => update({ category: null }) }] : []),
    ...filters.families.map((f) => ({ label: f, remove: () => toggle('color', f) })),
    ...filters.moods.map((m) => ({ label: m, remove: () => toggle('mood', m) })),
  ];

  const quoted = (list: string[]) => list.map((w) => `“${w}”`).join(', ');

  return (
    <div className="wrap pt-10">
      <h1 className="display text-[clamp(2.25rem,5vw,4.25rem)]">Explore palettes</h1>
      <div className="mt-7"><SearchBar live value={filters.query} onSearch={(q) => update({ q })} /></div>

      <div className="mt-8 grid gap-x-10 lg:grid-cols-[15.5rem_minmax(0,1fr)]">
        <aside aria-label="Filters" className="mb-6 lg:mb-0">
          <button className="btn w-full lg:hidden" aria-expanded={showFilters} aria-controls="filters" onClick={() => setShowFilters(!showFilters)}>
            <SlidersHorizontal size={17} />{showFilters ? 'Hide filters' : 'Filters'}{active.length > 0 && ` (${active.length})`}
          </button>
          <div id="filters" className={`${showFilters ? 'mt-5' : 'hidden'} lg:mt-0 lg:block`}>
            <FilterPanel filters={filters} counts={counts} onToggle={toggle}
              onCategory={(c) => update({ category: c && categoryId(c) })}
              onFavorites={() => update({ favorites: filters.favoritesOnly ? null : '1' })} />
          </div>
        </aside>

        <section aria-label="Results" className="min-w-0">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <p role="status" className="text-lg font-semibold tabular-nums">
              {results.length === PALETTES.length ? `All ${PALETTES.length} palettes` : `${results.length} ${results.length === 1 ? 'palette' : 'palettes'}`}
            </p>
            <div className="flex items-center gap-2">
              <label className="flex items-center gap-2.5 text-[0.9375rem]">
                <span className="text-mute">Sort</span>
                <select className="field w-auto pr-8" value={filters.sort ?? (searching ? '' : 'featured')} onChange={(e) => sortBy(e.target.value)}>
                  {searching && <option value="">Best match</option>}
                  {SORTS.map((s) => <option key={s} value={s}>{SORT_LABELS[s]}</option>)}
                </select>
              </label>
              {filters.sort === 'random' && <button className="btn px-3" aria-label="Shuffle again" onClick={() => sortBy('random')}><Shuffle size={17} /></button>}
            </div>
          </div>

          {active.length > 0 && (
            <div className="mb-5 flex flex-wrap items-center gap-1.5">
              {active.map((a) => <button key={a.label} className="chip" onClick={a.remove} aria-label={`Remove filter ${a.label}`}>{a.label}<X size={14} /></button>)}
              <button className="link px-2 text-sm" onClick={() => update(clearFilters)}>Clear filters</button>
            </div>
          )}

          {results.length > 0 && searching && (search.ignored.length > 0 || search.excluded.length > 0) && (
            <p className="mb-5 text-mute">
              {search.understood.length > 0 && `Showing matches for ${quoted(search.understood)}. `}
              {search.excluded.length > 0 && `Leaving out ${quoted(search.excluded)}. `}
              {search.ignored.length > 0 && `Nothing in the collection relates to ${quoted(search.ignored)}.`}
            </p>
          )}

          {results.length > 0 ? <PaletteGrid palettes={results} /> : (
            <EmptyState title={filters.favoritesOnly && !favorites.ids.length ? 'You have no favorites yet' : 'No palettes fit all of that'}>
              {filters.favoritesOnly && !favorites.ids.length ? (
                <p>Tap the heart on any palette to keep it here.</p>
              ) : search.results.length === 0 ? (
                <p>Nothing in the collection relates to {quoted([filters.query])}. Try describing a mood, a place, a color or what you’re making.</p>
              ) : (
                <p>{searching ? `${search.results.length} palettes match your search, but the filters rule them all out.` : 'These filters don’t overlap. Remove one to widen the results.'}</p>
              )}
              <div className="flex flex-wrap gap-2 text-ink">
                {active.length > 0 && <button className="btn btn-solid" onClick={() => update(clearFilters)}>Clear filters</button>}
                {searching && <button className="btn" onClick={() => update({ q: null })}>Clear search</button>}
              </div>
              {search.results.length === 0 && (
                <div className="flex flex-wrap gap-1.5 text-ink">
                  {SUGGESTIONS.map((s) => <button key={s} className="chip" onClick={() => update({ ...clearFilters, q: s })}>{s}</button>)}
                </div>
              )}
            </EmptyState>
          )}
        </section>
      </div>
    </div>
  );
}
