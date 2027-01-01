import { ArrowRight, Shuffle } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { MoodSelector } from '../components/MoodSelector';
import { PaletteGrid } from '../components/PaletteCard';
import { SearchBar } from '../components/SearchBar';
import { FEATURED_IDS, PALETTE_BY_ID, PALETTES } from '../data/palettes';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { copy } from '../utils/clipboard';
import { readableOn } from '../utils/contrast';

const EXAMPLES = ['Dark Academia', 'Minimalist', 'Luxury', 'Retro', 'Earthy', 'Cyberpunk', 'Pastel Dreams'];
const featured = FEATURED_IDS.map((id) => PALETTE_BY_ID.get(id)!);

export function Home() {
  useDocumentTitle();
  const navigate = useNavigate();
  const [shown, setShown] = useState(() => PALETTE_BY_ID.get('marrakech-riad')!);
  const search = (q: string) => navigate(q ? `/explore?q=${encodeURIComponent(q)}` : '/explore');
  const shuffle = () => {
    const others = PALETTES.filter((p) => p.id !== shown.id);
    setShown(others[Math.floor(Math.random() * others.length)]);
  };

  return (
    <>
      <section>
        <div className="wrap grid gap-x-12 gap-y-6 pt-10 pb-8 lg:grid-cols-[auto_1fr] lg:items-end">
          <h1 className="display text-[clamp(2.75rem,6.1vw,6.25rem)]">Find the colors <br className="hidden sm:block" />that feel right.</h1>
          <p className="max-w-[44ch] text-[1.0625rem] text-mute lg:pb-2">
            Explore beautiful color combinations, discover new aesthetics, and find the perfect palette for your next creative project.
          </p>
          <div className="lg:col-span-2">
            <SearchBar large onSearch={search} />
            <div className="mt-3 flex flex-wrap gap-1.5">
              {EXAMPLES.map((e) => <Link key={e} className="chip" to={`/explore?q=${encodeURIComponent(e)}`}>{e}</Link>)}
            </div>
          </div>
        </div>

        <div className="strip edged flex h-[clamp(12rem,34vh,24rem)]">
          {shown.colors.map((hex, i) => (
            <button key={i} onClick={() => copy(hex, hex, [hex])} aria-label={`Copy ${hex}`} style={{ background: hex, color: readableOn(hex) }}
              className="flex items-end px-2 pb-3 text-left -outline-offset-4 sm:px-5 sm:pb-4">
              <span className="title hex text-[0.75rem] max-sm:[writing-mode:vertical-rl] sm:text-[clamp(0.9rem,1.7vw,1.5rem)]">{hex}</span>
            </button>
          ))}
        </div>
        <div className="wrap flex flex-wrap items-center justify-between gap-4 py-5">
          <p aria-live="polite" className="min-w-0 flex-1 basis-64">
            <Link to={`/palette/${shown.id}`} className="title link text-xl">{shown.name}</Link>
            <span className="mt-1 block text-mute">{shown.description}</span>
          </p>
          <button className="btn btn-solid" onClick={shuffle}><Shuffle size={17} />Random palette</button>
        </div>
      </section>

      <section className="wrap pt-20">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <h2 className="title text-[clamp(1.75rem,3.4vw,2.75rem)]">Featured palettes</h2>
          <Link to="/explore" className="link inline-flex items-center gap-1.5 font-medium">See all {PALETTES.length}<ArrowRight size={17} /></Link>
        </div>
        <PaletteGrid palettes={featured} className="lg:grid-cols-4" />
      </section>

      <section className="wrap pt-24">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <h2 className="title text-[clamp(1.75rem,3.4vw,2.75rem)]">Start from a mood</h2>
          <Link to="/moods" className="link inline-flex items-center gap-1.5 font-medium">Compare moods side by side<ArrowRight size={17} /></Link>
        </div>
        <MoodSelector />
      </section>
    </>
  );
}
