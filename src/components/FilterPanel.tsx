import { Heart } from 'lucide-react';
import type { ReactNode } from 'react';
import { MOODS } from '../data/moods';
import { CATEGORIES } from '../data/palettes';
import type { Filters, usePaletteSearch } from '../hooks/usePaletteSearch';
import { COLOR_FAMILIES, type ColorFamily } from '../utils/colorUtils';

const DOTS: Record<ColorFamily, string> = {
  Red: '#D0312D', Orange: '#F0812B', Yellow: '#F4C92E', Green: '#4C9A52', Blue: '#2F6FC4', Purple: '#7D55B8', Pink: '#F09CB5',
  Brown: '#85573A', Black: '#151515', White: '#FFFFFF', Gray: '#929292',
  Multicolor: 'conic-gradient(#D0312D 0 20%, #F4C92E 0 40%, #4C9A52 0 60%, #2F6FC4 0 80%, #7D55B8 0)',
};

const Group = ({ title, children }: { title: string; children: ReactNode }) => (
  <fieldset className="border-t border-line pt-4">
    <legend className="float-left mb-3 w-full text-[0.9375rem] font-semibold">{title}</legend>
    <div className="clear-both">{children}</div>
  </fieldset>
);

interface Props {
  filters: Filters;
  counts: ReturnType<typeof usePaletteSearch>['counts'];
  onCategory: (c: string | null) => void;
  onToggle: (key: 'mood' | 'color', value: string) => void;
  onFavorites: () => void;
}

export function FilterPanel({ filters, counts, onCategory, onToggle, onFavorites }: Props) {
  return (
    <div className="space-y-6">
      <button className="chip w-full justify-center" aria-pressed={filters.favoritesOnly} onClick={onFavorites}>
        <Heart size={15} className={filters.favoritesOnly ? 'fill-current' : ''} /> Favorites only
      </button>

      <Group title="Color">
        <div className="grid grid-cols-2 gap-1.5">
          {COLOR_FAMILIES.map((f) => {
            const on = filters.families.includes(f);
            return (
              <button key={f} className="chip px-2" aria-pressed={on} disabled={!on && !counts.families[f]} onClick={() => onToggle('color', f)}>
                <span className="size-3.5 shrink-0 rounded-full ring-1 ring-black/20 dark:ring-white/30" style={{ background: DOTS[f] }} aria-hidden />{f}
              </button>
            );
          })}
        </div>
      </Group>

      <Group title="Mood">
        <div className="flex flex-wrap gap-1.5">
          {MOODS.map((m) => {
            const on = filters.moods.includes(m);
            return <button key={m} className="chip px-2" aria-pressed={on} disabled={!on && !counts.moods[m]} onClick={() => onToggle('mood', m)}>{m}</button>;
          })}
        </div>
      </Group>

      <Group title="Category">
        <div className="-mx-2">
          {[null, ...CATEGORIES].map((c) => {
            const on = filters.category === c;
            const n = c ? counts.categories[c] : counts.all;
            return (
              <button key={c ?? 'all'} aria-pressed={on} disabled={!on && !n} onClick={() => onCategory(c)}
                className={`flex min-h-9 w-full items-center justify-between gap-2 rounded-[2px] px-2 text-left text-[0.9375rem] disabled:opacity-40 ${on ? 'bg-ink text-bg' : 'enabled:hover:bg-surface'}`}>
                {c ?? 'All categories'}<span className={`text-sm tabular-nums ${on ? '' : 'text-mute'}`}>{n}</span>
              </button>
            );
          })}
        </div>
      </Group>
    </div>
  );
}
