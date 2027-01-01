import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { EmptyState } from '../components/EmptyState';
import { PaletteGrid } from '../components/PaletteCard';
import { SearchBar } from '../components/SearchBar';
import { showToast } from '../components/Toast';
import type { Palette } from '../data/palettes';
import { deleteCustomPalette, useCustomPalettes } from '../hooks/useCustomPalettes';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { findPalette, useFavorites } from '../hooks/useFavorites';
import { searchPalettes } from '../utils/search';

export function Favorites() {
  useDocumentTitle('Favorites');
  const { ids } = useFavorites();
  const custom = useCustomPalettes();
  const [query, setQuery] = useState('');

  const all = useMemo(() => {
    const mine = new Set(custom.map((p) => p.id));
    return [...ids.filter((id) => !mine.has(id)).map(findPalette).filter((p): p is Palette => !!p), ...custom];
  }, [ids, custom]);
  const found = useMemo(() => searchPalettes(all, query).results, [all, query]);
  const favorites = found.filter((p) => !p.custom);
  const mine = found.filter((p) => p.custom);

  return (
    <div className="wrap pt-10">
      <h1 className="display text-[clamp(2.25rem,5vw,4.25rem)]">Favorites</h1>
      {all.length === 0 ? (
        <EmptyState title="Nothing saved yet">
          <p>Tap the heart on a palette and it will be waiting here, even after you close the browser. Palettes you save from the playground show up here too.</p>
          <div className="flex flex-wrap gap-2 text-ink">
            <Link className="btn btn-solid" to="/explore">Explore palettes</Link>
            <Link className="btn" to="/moods">Browse by mood</Link>
          </div>
        </EmptyState>
      ) : (
        <>
          <div className="mt-7"><SearchBar live value={query} onSearch={setQuery} placeholder="Search your saved palettes" /></div>
          <p role="status" className="mt-6 text-lg font-semibold tabular-nums">{query ? `${found.length} of ${all.length} saved palettes` : `${all.length} saved ${all.length === 1 ? 'palette' : 'palettes'}`}</p>
          {found.length === 0 && (
            <EmptyState title="None of your saved palettes match">
              <p>Look for “{query}” in the whole collection instead?</p>
              <div className="flex flex-wrap gap-2 text-ink">
                <Link className="btn btn-solid" to={`/explore?q=${encodeURIComponent(query)}`}>Search everything</Link>
                <button className="btn" onClick={() => setQuery('')}>Clear search</button>
              </div>
            </EmptyState>
          )}
          {favorites.length > 0 && <section aria-label="Favorite palettes" className="mt-6"><PaletteGrid palettes={favorites} /></section>}
          {mine.length > 0 && (
            <section className="mt-16">
              <h2 className="title mb-6 text-2xl">Made by you</h2>
              <PaletteGrid palettes={mine} onDelete={(p) => { deleteCustomPalette(p.id); showToast(`Deleted ${p.name}`, p.colors); }} />
            </section>
          )}
        </>
      )}
    </div>
  );
}
