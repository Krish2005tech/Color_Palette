import { Link } from 'react-router-dom';
import { MoodSquare, moodCount } from '../components/MoodSelector';
import { MOOD_INFO, MOODS } from '../data/moods';
import { PALETTES } from '../data/palettes';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export function Moods() {
  useDocumentTitle('Browse by mood');
  return (
    <div className="wrap pt-10">
      <h1 className="display text-[clamp(2.25rem,5vw,4.25rem)]">Browse by mood</h1>
      <p className="mt-4 max-w-[56ch] text-[1.0625rem] text-mute">Twenty feelings and the colors that carry them. Pick a mood for the full list, or jump straight into a palette.</p>
      <ul className="mt-10 border-t border-line">
        {MOODS.map((mood) => {
          // Lead with palettes where this mood comes first.
          const samples = PALETTES.filter((p) => p.moods.includes(mood)).sort((a, b) => a.moods.indexOf(mood) - b.moods.indexOf(mood)).slice(0, 6);
          return (
            <li key={mood} className="grid grid-cols-[5rem_1fr] items-center gap-x-5 gap-y-4 border-b border-line py-5 lg:grid-cols-[6rem_19rem_1fr]">
              <Link to={`/explore?mood=${mood}`} className="group" tabIndex={-1} aria-hidden><MoodSquare mood={mood} /></Link>
              <div>
                <h2 className="title text-2xl"><Link to={`/explore?mood=${mood}`} className="hover:underline hover:underline-offset-4">{mood}</Link></h2>
                <p className="mt-1 text-mute">{MOOD_INFO[mood].note}</p>
                <p className="text-sm text-mute tabular-nums">{moodCount(mood)} palettes</p>
              </div>
              <div className="col-span-2 grid grid-cols-3 gap-2 sm:grid-cols-6 lg:col-span-1">
                {samples.map((p) => (
                  <Link key={p.id} to={`/palette/${p.id}`} className="group min-w-0">
                    <span className="strip edged flex h-16" aria-hidden>{p.colors.map((c, i) => <span key={i} style={{ background: c }} />)}</span>
                    <span className="mt-1.5 block truncate text-sm group-hover:underline group-hover:underline-offset-2">{p.name}</span>
                  </Link>
                ))}
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
