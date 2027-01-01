import { Copy, SlidersHorizontal } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ColorSwatch } from '../components/ColorSwatch';
import { ContrastChecker } from '../components/ContrastChecker';
import { ExportPanel } from '../components/ExportPanel';
import { FavoriteButton } from '../components/FavoriteButton';
import { PaletteGrid } from '../components/PaletteCard';
import { SampleDesign } from '../components/SampleDesign';
import { categoryId, PALETTES, type Palette } from '../data/palettes';
import { useCustomPalettes } from '../hooks/useCustomPalettes';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { findPalette } from '../hooks/useFavorites';
import { copy } from '../utils/clipboard';
import { colorDistance } from '../utils/colorUtils';
import { NotFound } from './NotFound';

/** Palettes whose colors sit closest to this one's, with a small lift for shared moods. */
function similar(palette: Palette) {
  const gap = (a: string[], b: string[]) => a.reduce((sum, c) => sum + Math.min(...b.map((d) => colorDistance(c, d))), 0) / a.length;
  return PALETTES.filter((p) => p.id !== palette.id)
    .map((p) => ({ p, d: gap(palette.colors, p.colors) + gap(p.colors, palette.colors) - 0.02 * p.moods.filter((m) => palette.moods.includes(m)).length }))
    .sort((a, b) => a.d - b.d).slice(0, 5).map((x) => x.p);
}

const Section = ({ title, children }: { title: string; children: ReactNode }) => (
  <section className="wrap pt-20">
    <h2 className="title mb-7 text-[clamp(1.5rem,2.8vw,2.25rem)]">{title}</h2>
    {children}
  </section>
);

const Tags = ({ title, tags, href = (t) => `/explore?q=${encodeURIComponent(t)}` }: { title: string; tags: string[]; href?: (tag: string) => string }) =>
  tags.length > 0 && (
    <div>
      <h3 className="mb-2.5 text-sm font-semibold">{title}</h3>
      <div className="flex flex-wrap gap-1.5">{tags.map((t) => <Link key={t} className="chip" to={href(t)}>{t}</Link>)}</div>
    </div>
  );

export function PaletteDetail() {
  const { id } = useParams();
  useCustomPalettes();
  const palette = findPalette(id);
  useDocumentTitle(palette?.name ?? 'Palette not found');
  if (!palette) return <NotFound what="palette" />;

  return (
    <div key={palette.id}>
      <div className="wrap flex flex-wrap items-end justify-between gap-x-10 gap-y-6 pt-10 pb-8">
        <div className="min-w-0">
          <h1 className="display text-[clamp(2.25rem,6vw,5rem)] break-words">{palette.name}</h1>
          <p className="mt-4 max-w-[58ch] text-[1.0625rem] text-mute">{palette.description}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button className="btn btn-solid" onClick={() => copy(palette.colors.join(', '), 'all HEX values', palette.colors)}><Copy size={17} />Copy palette</button>
          <FavoriteButton palette={palette} labelled />
          <Link className="btn" to={`/playground?palette=${palette.id}`}><SlidersHorizontal size={17} />Edit in playground</Link>
        </div>
      </div>

      <div className="flex flex-col max-md:px-4 md:flex-row">
        {palette.colors.map((hex, i) => <ColorSwatch key={i} hex={hex} />)}
      </div>

      <div className="wrap grid gap-8 pt-10 sm:grid-cols-2 lg:grid-cols-4">
        <Tags title="Moods" tags={palette.moods} href={(t) => `/explore?mood=${t}`} />
        <Tags title="Aesthetics" tags={palette.aesthetics} />
        <Tags title="Works well for" tags={palette.useCases} />
        <Tags title="Color families" tags={palette.colorFamilies} href={(t) => `/explore?color=${t}`} />
      </div>

      <Section title="In use"><SampleDesign colors={palette.colors} /></Section>
      <Section title="Text contrast"><ContrastChecker colors={palette.colors} /></Section>
      <Section title="Export"><ExportPanel palette={palette} /></Section>
      <Section title="Similar palettes">
        <PaletteGrid palettes={similar(palette)} />
        {!palette.custom && <Link className="link mt-8 inline-block" to={`/explore?category=${categoryId(palette.category)}`}>Everything in {palette.category}</Link>}
      </Section>
    </div>
  );
}
