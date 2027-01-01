import { useState } from 'react';
import { contrastRatio, formatRatio, legibleFrom, readableOn } from '../utils/contrast';
import { assignRoles, suggestedBackground } from '../utils/roles';

/** The palette at work on a small page, with each color doing one job. */
export function SampleDesign({ colors }: { colors: string[] }) {
  const [choice, setChoice] = useState<number | null>(null);
  const bgIndex = choice !== null && choice < colors.length ? choice : suggestedBackground(colors);
  const { background, text, primary, secondary, accent } = assignRoles(colors, bgIndex);
  // Small text has to be readable even where the palette can't manage it.
  const body = legibleFrom(background, [text]);
  const on = (c: string) => legibleFrom(c, colors);
  const ratio = contrastRatio(body, background);
  const borrowed = body !== text;

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <span className="text-sm font-semibold">Background</span>
        <div className="flex gap-1.5">
          {colors.map((c, i) => (
            <button key={i} onClick={() => setChoice(i)} aria-pressed={i === bgIndex} aria-label={`Use ${c} as the background`}
              className={`edged size-9 ${i === bgIndex ? 'ring-2 ring-ink ring-offset-2 ring-offset-bg' : ''}`} style={{ background: c }} />
          ))}
        </div>
      </div>

      <div className="edged grid gap-10 p-6 transition-colors duration-300 sm:p-10 lg:grid-cols-[1.25fr_1fr] lg:items-center lg:p-14" style={{ background, color: body }}>
        <div>
          <span className="mb-6 block h-2 w-16" style={{ background: accent }} />
          <p role="heading" aria-level={3} className="display text-[clamp(2.25rem,5vw,4rem)]">Open studio, Saturday at ten</p>
          <p className="mt-5 max-w-[46ch] text-[1.0625rem]">
            Meet the printmakers, pull a proof of your own, and take home whatever dries in time. Coffee is on us and there is no need to book.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <span className="rounded-[2px] px-5 py-3 font-semibold" style={{ background: primary, color: on(primary) }}>Save a place</span>
            <span className="rounded-[2px] px-5 py-3 font-semibold" style={{ boxShadow: `inset 0 0 0 2px ${body}` }}>Get directions</span>
          </div>
        </div>
        <div className="p-6 sm:p-8" style={{ background: secondary, color: on(secondary) }}>
          <div className="mb-10 flex h-24" aria-hidden>
            {[primary, accent, text, background].map((c, i) => <span key={i} style={{ background: c, flex: 4 - i }} />)}
          </div>
          <p className="title text-2xl">Two-color linocut</p>
          <p className="mt-2">A half-day class for complete beginners. All tools, ink and paper provided.</p>
          <span className="mt-6 inline-block rounded-[2px] px-3 py-1.5 text-sm font-semibold" style={{ background: accent, color: on(accent) }}>4 places left</span>
        </div>
      </div>
      <p className="mt-3 text-sm text-mute">
        Paragraph text is {formatRatio(ratio)} against the background.
        {borrowed && ` No color in this palette is readable enough here, so the sample borrows ${readableOn(background) === '#FFFFFF' ? 'white' : 'near-black'}. Try another background.`}
      </p>
    </div>
  );
}
