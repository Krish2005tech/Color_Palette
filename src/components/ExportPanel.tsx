import { Copy, Download } from 'lucide-react';
import { useState } from 'react';
import { copy } from '../utils/clipboard';
import { downloadText, EXPORT_FORMATS, slugify, type Exportable } from '../utils/export';
import { showToast } from './Toast';

export function ExportPanel({ palette }: { palette: Exportable }) {
  const [active, setActive] = useState<string>('css');
  const format = EXPORT_FORMATS.find((f) => f.id === active) ?? EXPORT_FORMATS[0];
  const code = format.build(palette);
  const filename = slugify(palette.name) + format.suffix;
  return (
    <div>
      <div className="flex flex-wrap gap-1.5" role="group" aria-label="Export format">
        {EXPORT_FORMATS.map((f) => <button key={f.id} className="chip" aria-pressed={f.id === format.id} onClick={() => setActive(f.id)}>{f.label}</button>)}
      </div>
      <pre tabIndex={0} aria-label={`${format.label} export`} className="mt-4 h-72 overflow-auto border border-line bg-surface p-5 font-mono text-sm leading-relaxed">{code}</pre>
      <div className="mt-4 flex flex-wrap gap-3">
        <button className="btn btn-solid" onClick={() => copy(code, format.label, palette.colors)}><Copy size={17} />Copy {format.label}</button>
        <button className="btn" onClick={() => { downloadText(filename, code, format.mime); showToast(`Downloaded ${filename}`, palette.colors); }}><Download size={17} />Download</button>
      </div>
    </div>
  );
}
