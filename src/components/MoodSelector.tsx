import { Link } from 'react-router-dom';
import { MOOD_INFO, MOODS, type Mood } from '../data/moods';
import { PALETTES } from '../data/palettes';

export const moodCount = (mood: Mood) => PALETTES.filter((p) => p.moods.includes(mood)).length;

/** Nested squares: the classic way to study how neighboring colors change each other. */
export function MoodSquare({ mood }: { mood: Mood }) {
  return (
    <span className="edged relative block aspect-square overflow-hidden" style={{ background: MOOD_INFO[mood].colors[0] }} aria-hidden>
      {MOOD_INFO[mood].colors.slice(1).map((c, i) => {
        const size = 78 - i * 23;
        return (
          <span key={i} className="absolute left-1/2 -translate-x-1/2 transition-transform duration-500 ease-out group-hover:scale-[1.07]"
            style={{ background: c, width: `${size}%`, height: `${size}%`, bottom: `${6 + i * 5}%` }} />
        );
      })}
    </span>
  );
}

export function MoodSelector() {
  return (
    <ul className="grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-4 lg:grid-cols-5">
      {MOODS.map((mood) => (
        <li key={mood}>
          <Link to={`/explore?mood=${mood}`} className="group block">
            <MoodSquare mood={mood} />
            <span className="mt-2.5 flex items-baseline justify-between gap-2">
              <span className="font-semibold group-hover:underline group-hover:underline-offset-4">{mood}</span>
              <span className="text-sm text-mute tabular-nums" aria-label={`${moodCount(mood)} palettes`}>{moodCount(mood)}</span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
