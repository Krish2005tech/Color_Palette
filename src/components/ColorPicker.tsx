import { Pipette } from 'lucide-react';
import { useEffect, useState } from 'react';
import { hexToHsl, hslToHex, normalizeHex, type HSL } from '../utils/colorUtils';

interface EyeDropperCtor { new (): { open(): Promise<{ sRGBHex: string }> } }
const EyeDropper = (window as unknown as { EyeDropper?: EyeDropperCtor }).EyeDropper;

/** HSL sliders plus a HEX field. Hue and saturation survive a trip through gray, black or white. */
export function ColorPicker({ value, onChange }: { value: string; onChange: (hex: string) => void }) {
  const [hsl, setHsl] = useState<HSL>(() => hexToHsl(value));
  const [text, setText] = useState(value);

  useEffect(() => {
    setText(value);
    setHsl((prev) => (hslToHex(prev) === value ? prev : hexToHsl(value)));
  }, [value]);

  const slide = (part: Partial<HSL>) => {
    const next = { ...hsl, ...part };
    setHsl(next);
    onChange(hslToHex(next));
  };
  const { h, s, l } = hsl;
  const ramp = (at: (t: number) => HSL) => `linear-gradient(to right, ${[0, 1, 2, 3, 4, 5, 6].map((i) => hslToHex(at(i / 6))).join(', ')})`;
  const invalid = normalizeHex(text) === null;
  const sliders = [
    { label: 'Hue', max: 360, value: h, unit: '°', set: (v: number) => slide({ h: v }), bg: ramp((t) => ({ h: t * 360, s: 90, l: 52 })) },
    { label: 'Saturation', max: 100, value: s, unit: '%', set: (v: number) => slide({ s: v }), bg: ramp((t) => ({ h, s: t * 100, l })) },
    { label: 'Lightness', max: 100, value: l, unit: '%', set: (v: number) => slide({ l: v }), bg: ramp((t) => ({ h, s, l: t * 100 })) },
  ];

  return (
    <div className="space-y-3.5">
      {sliders.map((c) => (
        <label key={c.label} className="block text-sm">
          <span className="mb-1.5 flex justify-between"><span>{c.label}</span><span className="text-mute tabular-nums">{Math.round(c.value)}{c.unit}</span></span>
          <input type="range" className="slider" min={0} max={c.max} value={Math.round(c.value)} style={{ background: c.bg }} onChange={(e) => c.set(Number(e.target.value))} />
        </label>
      ))}
      <div className="flex gap-2">
        <input
          aria-label="HEX value" aria-invalid={invalid} spellCheck={false} maxLength={7} value={text}
          className={`field hex ${invalid ? 'border-heart' : ''}`}
          onChange={(e) => {
            setText(e.target.value);
            const raw = e.target.value.replace('#', '');
            const hex = normalizeHex(raw);
            // Wait for all six digits while typing, or "#abc" would jump ahead of "#abcdef".
            if (hex && raw.length === 6) onChange(hex);
          }}
          onBlur={() => { const hex = normalizeHex(text); if (hex) { onChange(hex); setText(hex); } else setText(value); }}
          onKeyDown={(e) => { if (e.key === 'Enter') e.currentTarget.blur(); }}
        />
        {EyeDropper && (
          <button type="button" className="btn px-3" aria-label="Pick a color from the screen"
            onClick={() => new EyeDropper().open().then((r) => { const hex = normalizeHex(r.sRGBHex); if (hex) onChange(hex); }, () => {})}>
            <Pipette size={18} />
          </button>
        )}
      </div>
    </div>
  );
}
