import { Copy, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { Palette } from '../data/palettes';
import { copy } from '../utils/clipboard';
import { readableOn } from '../utils/contrast';
import { FavoriteButton } from './FavoriteButton';

/** Styled after a paint-store strip: stacked chips, each with its code printed on it. */
export function PaletteCard({ palette, onDelete }: { palette: Palette; onDelete?: () => void }) {
  const url = `/palette/${palette.id}`;
  return (
    <article className="flex flex-col">
      <Link to={url} tabIndex={-1} aria-hidden className="strip edged flex h-64 flex-col">
        {palette.colors.map((hex, i) => (
          <span key={i} className="hex flex items-end px-3 pb-1.5 text-[0.8125rem] leading-none" style={{ background: hex, color: readableOn(hex) }}>{hex}</span>
        ))}
      </Link>
      <div className="mt-2 flex items-start justify-between gap-1">
        <h3 className="title min-w-0 pt-2 text-[1.0625rem]">
          <Link to={url} className="hover:underline hover:underline-offset-4">{palette.name}</Link>
        </h3>
        <div className="-mr-2 flex shrink-0">
          <button className="icon-btn" aria-label={`Copy ${palette.name}`} title="Copy HEX values" onClick={() => copy(palette.colors.join(', '), palette.name, palette.colors)}>
            <Copy size={17} />
          </button>
          {onDelete
            ? <button className="icon-btn" aria-label={`Delete ${palette.name}`} onClick={onDelete}><Trash2 size={17} /></button>
            : <FavoriteButton palette={palette} />}
        </div>
      </div>
      {palette.moods.length > 0 && (
        <p className="text-sm text-mute">
          {palette.moods.map((m, i) => (
            <span key={m}>{i > 0 && ', '}<Link to={`/explore?mood=${m}`} className="hover:text-ink hover:underline hover:underline-offset-2">{m}</Link></span>
          ))}
        </p>
      )}
    </article>
  );
}

export function PaletteGrid({ palettes, onDelete, className = 'md:grid-cols-[repeat(auto-fill,minmax(14.5rem,1fr))]' }: { palettes: Palette[]; onDelete?: (p: Palette) => void; className?: string }) {
  return (
    <div className={`grid grid-cols-1 gap-x-5 gap-y-9 min-[30rem]:grid-cols-2 ${className}`}>
      {palettes.map((p) => <PaletteCard key={p.id} palette={p} onDelete={onDelete && (() => onDelete(p))} />)}
    </div>
  );
}
