import { Copy } from 'lucide-react';
import { copy } from '../utils/clipboard';
import { formatHsl, formatRgb } from '../utils/colorUtils';
import { readableOn } from '../utils/contrast';

/** One color at full size, with its HEX, RGB and HSL values ready to copy. */
export function ColorSwatch({ hex, role }: { hex: string; role?: string }) {
  const values = [['HEX', hex], ['RGB', formatRgb(hex)], ['HSL', formatHsl(hex)]];
  return (
    <div className="flex min-w-0 flex-1 md:flex-col">
      <button
        onClick={() => copy(hex, hex, [hex])}
        aria-label={`Copy ${hex}`}
        className="edged group flex w-2/5 flex-col justify-between p-3 text-left md:h-[clamp(14rem,44vh,26rem)] md:w-full md:p-4"
        style={{ background: hex, color: readableOn(hex) }}
      >
        <Copy size={18} className="transition-opacity md:opacity-0 md:group-hover:opacity-100 md:group-focus-visible:opacity-100" aria-hidden />
        <span className="title hex text-base md:text-[clamp(1rem,1.7vw,1.625rem)]">{hex}</span>
      </button>
      <div className="min-w-0 flex-1 py-2 pl-3 md:px-2 md:pt-3 lg:px-3">
        {role && <p className="px-2 pb-1 text-sm font-semibold first-letter:uppercase md:px-1">{role}</p>}
        {values.map(([format, value]) => (
          <button key={format} onClick={() => copy(value, value, [hex])} aria-label={`Copy ${format} ${value}`}
            className="hex group flex min-h-9 w-full items-center justify-between gap-2 rounded-[2px] px-2 text-left text-[0.8125rem] hover:bg-surface md:px-1">
            <span className="truncate">{value}</span>
            <Copy size={14} className="shrink-0 text-mute opacity-60 transition-opacity group-hover:opacity-100 md:max-lg:hidden" aria-hidden />
          </button>
        ))}
      </div>
    </div>
  );
}
