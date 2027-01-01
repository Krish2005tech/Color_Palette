import { Copy, SlidersHorizontal } from 'lucide-react';
import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { Link } from 'react-router-dom';
import { ColorPicker } from '../components/ColorPicker';
import { ColorSwatch } from '../components/ColorSwatch';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { copy } from '../utils/clipboard';
import { clamp, hexToHsl, hslToHex, wrapHue, type HSL } from '../utils/colorUtils';
import { HARMONIES, HARMONY_KEYS, harmonyColors, type Harmony } from '../utils/harmony';

/** Hue as angle (0° at the top, clockwise), saturation as distance from the center. In percent of the wheel. */
const position = ({ h, s }: HSL) => {
  const a = ((h - 90) * Math.PI) / 180;
  return { x: 50 + Math.cos(a) * s * 0.5, y: 50 + Math.sin(a) * s * 0.5 };
};

export function ColorWheel() {
  useDocumentTitle('Color wheel');
  // HSL is the source of truth, so hue isn't lost when saturation reaches zero.
  const [base, setBase] = useState<HSL>({ h: 16, s: 78, l: 52 });
  const [harmony, setHarmony] = useState<Harmony>('split-complementary');
  const wheel = useRef<HTMLDivElement>(null);
  const handle = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);

  const baseHex = hslToHex(base);
  const colors = harmonyColors(baseHex, harmony);
  const rule = HARMONIES[harmony];
  // Draw markers from the rule's exact angles; monochromatic steps share a spot, so only the base shows.
  const markers = rule.offsets.map((o, i) => ({ offset: o as number, hex: harmony === 'monochromatic' ? baseHex : colors[i], ...position({ ...base, h: base.h + o }) }));

  const pick = (e: PointerEvent) => {
    const box = wheel.current!.getBoundingClientRect();
    const x = (e.clientX - box.left) / box.width - 0.5;
    const y = (e.clientY - box.top) / box.height - 0.5;
    const s = Math.round(clamp(Math.hypot(x, y) * 200, 0, 100));
    setBase((b) => ({ ...b, s, h: s === 0 ? b.h : Math.round(wrapHue((Math.atan2(y, x) * 180) / Math.PI + 90)) }));
  };
  const onKey = (e: KeyboardEvent) => {
    const step = e.shiftKey ? 10 : 1;
    const move = { ArrowRight: [step, 0], ArrowLeft: [-step, 0], ArrowUp: [0, step], ArrowDown: [0, -step] }[e.key];
    if (!move) return;
    e.preventDefault();
    setBase((b) => ({ ...b, h: wrapHue(b.h + move[0]), s: clamp(b.s + move[1], 0, 100) }));
  };
  useEffect(() => {
    const stop = () => { dragging.current = false; };
    addEventListener('pointerup', stop);
    addEventListener('pointercancel', stop);
    return () => { removeEventListener('pointerup', stop); removeEventListener('pointercancel', stop); };
  }, []);

  // At one lightness, HSL is linear between the six primary hues and toward gray, so two gradients draw it exactly.
  const at = (h: number, s = 100) => hslToHex({ h, s, l: base.l });
  const gray = at(0, 0);
  const wheelImage = `radial-gradient(closest-side, ${gray}, ${gray}00), conic-gradient(${[0, 60, 120, 180, 240, 300, 360].map((h) => `${at(h)} ${h}deg`).join(', ')})`;

  return (
    <div>
      <div className="wrap pt-10">
        <h1 className="display text-[clamp(2.25rem,5vw,4.25rem)]">Color wheel</h1>
        <div className="mt-8 grid gap-x-16 gap-y-10 lg:grid-cols-[minmax(0,32rem)_minmax(0,1fr)] lg:items-start">
          <div ref={wheel} className="relative mx-auto aspect-square w-full max-w-[32rem] cursor-crosshair touch-none rounded-full select-none" style={{ background: wheelImage }}
            onPointerDown={(e) => { dragging.current = true; e.currentTarget.setPointerCapture(e.pointerId); pick(e); handle.current?.focus({ preventScroll: true }); }}
            onPointerMove={(e) => { if (dragging.current) pick(e); }}>
            <svg viewBox="0 0 100 100" className="pointer-events-none absolute inset-0" aria-hidden>
              {markers.map((m) => (
                <g key={m.offset} strokeLinecap="round">
                  <line x1="50" y1="50" x2={m.x} y2={m.y} stroke="#fff" strokeWidth="1" />
                  <line x1="50" y1="50" x2={m.x} y2={m.y} stroke="#111" strokeWidth="0.4" />
                </g>
              ))}
            </svg>
            {markers.filter((m) => m.offset !== 0).map((m) => (
              <span key={m.offset} aria-hidden className="pointer-events-none absolute size-7 -translate-1/2 rounded-full border-3 border-white shadow-[0_0_0_1.5px_#111]" style={{ left: `${m.x}%`, top: `${m.y}%`, background: m.hex }} />
            ))}
            <div ref={handle} role="slider" tabIndex={0} aria-label="Base color on the wheel. Left and right change hue, up and down change saturation."
              aria-valuemin={0} aria-valuemax={360} aria-valuenow={Math.round(base.h)} aria-valuetext={`Hue ${Math.round(base.h)} degrees, saturation ${Math.round(base.s)} percent, ${baseHex}`}
              onKeyDown={onKey} className="absolute size-11 -translate-1/2 cursor-grab rounded-full border-4 border-white shadow-[0_0_0_2px_#111] active:cursor-grabbing"
              style={{ left: `${position(base).x}%`, top: `${position(base).y}%`, background: baseHex }} />
          </div>

          <div className="max-w-xl">
            <h2 className="mb-3 font-semibold">Harmony</h2>
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Harmony type">
              {HARMONY_KEYS.map((h) => <button key={h} className="chip" aria-pressed={h === harmony} onClick={() => setHarmony(h)}>{HARMONIES[h].label}</button>)}
            </div>
            <p className="mt-4 min-h-12 text-mute">{rule.note}</p>
            <h2 className="mt-8 mb-3 font-semibold">Base color</h2>
            <ColorPicker value={baseHex} onChange={(hex) => setBase((b) => (hslToHex(b) === hex ? b : keepHue(hexToHsl(hex), b)))} />
          </div>
        </div>
      </div>

      <section className="pt-14" aria-label="Harmony colors">
        <div className="wrap mb-6 flex flex-wrap items-end justify-between gap-4">
          <h2 className="title text-[clamp(1.5rem,2.8vw,2.25rem)]">{rule.label} with {baseHex}</h2>
          <div className="flex flex-wrap gap-2">
            <button className="btn btn-solid" onClick={() => copy(colors.join(', '), 'all HEX values', colors)}><Copy size={17} />Copy colors</button>
            <Link className="btn" to={`/playground?colors=${colors.map((c) => c.slice(1)).join('-')}`}><SlidersHorizontal size={17} />Edit in playground</Link>
          </div>
        </div>
        <div className="flex flex-col max-md:px-4 md:flex-row">
          {colors.map((hex, i) => <ColorSwatch key={i} hex={hex} role={harmony !== 'monochromatic' && rule.offsets[i] === 0 ? 'Base' : harmony === 'monochromatic' ? (hex === baseHex ? 'Base' : `${Math.round(hexToHsl(hex).l)}% lightness`) : `${rule.offsets[i] > 0 ? '+' : '−'}${Math.abs(rule.offsets[i])}°`} />)}
        </div>
      </section>
    </div>
  );
}

/** Grays, black and white carry no hue (or saturation) of their own, so hold on to the previous one. */
function keepHue(next: HSL, previous: HSL): HSL {
  if (next.l <= 0 || next.l >= 100) return { ...previous, l: next.l };
  return next.s === 0 ? { ...next, h: previous.h } : next;
}
