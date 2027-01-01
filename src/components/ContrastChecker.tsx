import { ArrowLeftRight, Check, X } from 'lucide-react';
import { useState } from 'react';
import { contrastRatio, formatRatio, readableOn, wcagResults } from '../utils/contrast';

const Chips = ({ label, colors, selected, onSelect }: { label: string; colors: string[]; selected: number; onSelect: (i: number) => void }) => (
  <div>
    <p className="mb-2 text-sm font-semibold">{label}</p>
    <div className="flex flex-wrap gap-1.5">
      {colors.map((c, i) => (
        <button key={i} onClick={() => onSelect(i)} aria-label={`${label} ${c}`} aria-pressed={i === selected} style={{ background: c, color: readableOn(c) }}
          className={`edged grid size-10 place-items-center ${i === selected ? 'ring-2 ring-ink ring-offset-2 ring-offset-bg' : ''}`}>
          {i === selected && <Check size={17} />}
        </button>
      ))}
    </div>
  </div>
);

export function ContrastChecker({ colors }: { colors: string[] }) {
  // Start on the most legible pair.
  const [pair, setPair] = useState(() => {
    let best = { fg: 0, bg: colors.length - 1, ratio: 0 };
    colors.forEach((a, fg) => colors.forEach((b, bg) => {
      const ratio = contrastRatio(a, b);
      if (fg < bg && ratio > best.ratio) best = { fg, bg, ratio };
    }));
    return { fg: best.fg, bg: best.bg };
  });
  const fg = colors[Math.min(pair.fg, colors.length - 1)];
  const bg = colors[Math.min(pair.bg, colors.length - 1)];
  const ratio = contrastRatio(fg, bg);
  const w = wcagResults(ratio);
  const checks = [
    ['AA normal text', '4.5:1', w.aaNormal], ['AA large text', '3:1', w.aaLarge],
    ['AAA normal text', '7:1', w.aaaNormal], ['AAA large text', '4.5:1', w.aaaLarge],
  ] as const;

  return (
    <div className="grid gap-10 lg:grid-cols-2">
      <div>
        <div className="edged flex min-h-52 flex-col justify-between gap-6 p-6" style={{ background: bg, color: fg }}>
          <p className="display text-[clamp(2.5rem,6vw,4rem)] tabular-nums">{formatRatio(ratio)}</p>
          <div>
            <p className="text-2xl font-semibold">Large text, 24 pixels and up</p>
            <p className="mt-1">Normal text at 16 pixels. This is how a paragraph would read in these two colors.</p>
          </div>
        </div>
        <div className="mt-5 flex flex-wrap items-end gap-x-6 gap-y-4">
          <Chips label="Text" colors={colors} selected={pair.fg} onSelect={(i) => setPair({ ...pair, fg: i })} />
          <button className="icon-btn" aria-label="Swap text and background" onClick={() => setPair({ fg: pair.bg, bg: pair.fg })}><ArrowLeftRight size={18} /></button>
          <Chips label="Background" colors={colors} selected={pair.bg} onSelect={(i) => setPair({ ...pair, bg: i })} />
        </div>
        <ul className="mt-6 grid border-t border-line sm:grid-cols-2 sm:gap-x-6">
          {checks.map(([name, needs, pass]) => (
            <li key={name} className="flex items-center justify-between border-b border-line py-2.5">
              <span>{name} <span className="text-sm text-mute">{needs}</span></span>
              <span className={`flex items-center gap-1 font-semibold ${pass ? '' : 'text-heart'}`}>{pass ? <Check size={17} /> : <X size={17} />}{pass ? 'Pass' : 'Fail'}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="min-w-0">
        <p className="mb-3 text-sm text-mute">Every pair in this palette. Row is the text color, column is the background. Pick one to test it.</p>
        <div className="grid gap-px" style={{ gridTemplateColumns: `repeat(${colors.length}, minmax(0, 1fr))` }}>
          {colors.flatMap((text, row) => colors.map((back, col) => {
            if (row === col) return <span key={`${row}-${col}`} className="edged aspect-[5/4]" style={{ background: back }} aria-hidden />;
            const r = contrastRatio(text, back);
            const on = row === pair.fg && col === pair.bg;
            return (
              <button key={`${row}-${col}`} onClick={() => setPair({ fg: row, bg: col })} aria-pressed={on}
                aria-label={`${text} on ${back}, ${formatRatio(r)}`}
                className={`edged flex aspect-[5/4] flex-col items-center justify-center text-xs tabular-nums sm:text-sm ${on ? 'z-10 outline-2 outline-offset-2 outline-ink' : ''}`}
                style={{ background: back, color: readableOn(back) }}>
                <span className="text-base leading-tight font-bold sm:text-xl" style={{ color: text }} aria-hidden>Aa</span>
                {(Math.floor(r * 10 + 1e-9) / 10).toFixed(1)}
              </button>
            );
          }))}
        </div>
      </div>
    </div>
  );
}
