import { Copy, Lock, LockOpen, Plus, RefreshCw, Save, Trash2, Undo2, Wand2 } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ColorPicker } from '../components/ColorPicker';
import { ExportPanel } from '../components/ExportPanel';
import { PaletteGrid } from '../components/PaletteCard';
import { SampleDesign } from '../components/SampleDesign';
import { showToast } from '../components/Toast';
import { CATEGORIES, FEATURED_IDS, PALETTES } from '../data/palettes';
import { deleteCustomPalette, saveCustomPalette, useCustomPalettes } from '../hooks/useCustomPalettes';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { findPalette } from '../hooks/useFavorites';
import { copy } from '../utils/clipboard';
import { normalizeHex } from '../utils/colorUtils';
import { readableOn } from '../utils/contrast';
import { HARMONIES, HARMONY_KEYS, nudge, regenerate, suggestAddition, type Harmony } from '../utils/harmony';
import { createStore } from '../utils/store';

const MIN = 2;
const MAX = 8;

interface Slot { key: number; hex: string; locked: boolean }
interface Draft { name: string; colors: string[]; locked: boolean[] }
const draftStore = createStore<Draft | null>('playground-draft', null, (v): v is Draft | null => {
  const d = v as Draft | null;
  return d === null || (typeof d === 'object' && typeof d.name === 'string' && Array.isArray(d.locked) && Array.isArray(d.colors)
    && d.colors.length >= MIN && d.colors.length <= MAX && d.colors.every((c) => typeof c === 'string' && normalizeHex(c) === c));
});

let nextKey = 0;
const toSlots = (colors: string[], locked: boolean[] = []): Slot[] => colors.map((hex, i) => ({ key: nextKey++, hex, locked: Boolean(locked[i]) }));

/** What to open with: a linked palette, linked colors, the last draft, or a default. */
function initialDraft(params: URLSearchParams): Draft {
  const linked = findPalette(params.get('palette'));
  if (linked) return { name: linked.name, colors: linked.colors, locked: [] };
  const colors = (params.get('colors') ?? '').split('-').map(normalizeHex).filter((c): c is string => c !== null).slice(0, MAX);
  if (colors.length >= MIN) return { name: 'Untitled', colors, locked: [] };
  const fallback = findPalette(FEATURED_IDS[0])!;
  return draftStore.get() ?? { name: fallback.name, colors: fallback.colors, locked: [] };
}

export function Playground() {
  useDocumentTitle('Playground');
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const saved = useCustomPalettes();

  const [start] = useState(() => initialDraft(params));
  const [name, setName] = useState(start.name);
  const [slots, setSlots] = useState<Slot[]>(() => toSlots(start.colors, start.locked));
  const [history, setHistory] = useState<Slot[][]>([]);
  const [editing, setEditing] = useState<number | null>(null);
  const [harmony, setHarmony] = useState<Harmony | 'any'>('any');
  const lastEdit = useRef<{ key: number; at: number }>({ key: -1, at: 0 });

  const colors = slots.map((s) => s.hex);
  const locked = slots.map((s) => s.locked);
  const allLocked = locked.every(Boolean);

  // The draft takes over from the link, so a refresh keeps your edits.
  useEffect(() => { if (params.size) navigate('/playground', { replace: true, preventScrollReset: true }); }, [params, navigate]);
  useEffect(() => {
    const timer = setTimeout(() => draftStore.set({ name, colors: slots.map((s) => s.hex), locked: slots.map((s) => s.locked) }), 200);
    return () => clearTimeout(timer);
  }, [name, slots]);

  const commit = useCallback((next: Slot[]) => {
    setHistory((h) => [...h.slice(-49), slots]);
    setSlots(next);
    lastEdit.current.key = -1;
  }, [slots]);
  const recolor = useCallback((next: string[]) => commit(slots.map((s, i) => ({ ...s, hex: next[i] }))), [commit, slots]);

  const generate = useCallback(() => {
    if (!slots.every((s) => s.locked)) recolor(regenerate(slots.map((s) => s.hex), slots.map((s) => s.locked), harmony));
  }, [slots, harmony, recolor]);

  // Space regenerates, unless it's needed by whatever has focus.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code !== 'Space' || e.repeat || (e.target as HTMLElement).closest('button, a, input, select, textarea, pre')) return;
      e.preventDefault();
      generate();
    };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  }, [generate]);

  const edit = (key: number, hex: string) => {
    if (slots.find((s) => s.key === key)?.hex === hex) return;
    const next = slots.map((s) => (s.key === key ? { ...s, hex } : s));
    // One drag of a slider is one undo step, not hundreds.
    const now = Date.now();
    const sameGesture = lastEdit.current.key === key && now - lastEdit.current.at < 800;
    if (sameGesture) setSlots(next);
    else commit(next);
    lastEdit.current = { key, at: now };
  };
  const undo = () => {
    const previous = history.at(-1);
    if (!previous) return;
    setSlots(previous);
    setHistory(history.slice(0, -1));
    lastEdit.current.key = -1;
  };
  const load = (id: string) => {
    const p = findPalette(id);
    if (!p) return;
    commit(toSlots(p.colors));
    setName(p.name);
    setEditing(null);
  };
  const save = () => {
    const source = PALETTES.find((p) => p.name === name.trim());
    const title = source ? `${source.name} remix` : name.trim() || 'Untitled';
    saveCustomPalette(title, colors);
    setName(title);
    showToast(`Saved ${title}`, colors);
  };

  const current = slots.find((s) => s.key === editing);

  return (
    <div>
      <div className="wrap flex flex-wrap items-end justify-between gap-x-8 gap-y-5 pt-10 pb-7">
        <div>
          <h1 className="display text-[clamp(2.25rem,5vw,4.25rem)]">Playground</h1>
          <p className="mt-3 max-w-[56ch] text-mute">Lock the colors you like and regenerate the rest.<span className="hidden lg:inline"> Press Space to go again.</span></p>
        </div>
        <label className="w-full text-sm sm:w-72">
          <span className="mb-1.5 block font-semibold">Start from a palette</span>
          <select className="field" value="" onChange={(e) => load(e.target.value)}>
            <option value="" disabled>Choose a palette</option>
            {saved.length > 0 && <optgroup label="Yours">{saved.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</optgroup>}
            {CATEGORIES.map((c) => <optgroup key={c} label={c}>{PALETTES.filter((p) => p.category === c).map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</optgroup>)}
          </select>
        </label>
      </div>

      <div className="edged flex flex-col md:h-[clamp(18rem,46vh,30rem)] md:flex-row">
        {slots.map((s, i) => (
          <div key={s.key} className="flex min-w-0 flex-1 items-center justify-between gap-1 px-4 py-2 transition-colors duration-300 md:flex-col md:items-stretch md:px-3 md:py-4"
            style={{ background: s.hex, color: readableOn(s.hex) }}>
            <div className="flex md:flex-wrap">
              <button className="icon-btn" aria-pressed={s.locked} aria-label={`Lock color ${i + 1}, ${s.hex}`} title={s.locked ? 'Unlock' : 'Lock'}
                onClick={() => setSlots(slots.map((x) => (x.key === s.key ? { ...x, locked: !x.locked } : x)))}>
                {s.locked ? <Lock size={19} strokeWidth={2.5} /> : <LockOpen size={19} className="opacity-70" />}
              </button>
              <button className="icon-btn" aria-label={`Copy ${s.hex}`} title="Copy" onClick={() => copy(s.hex, s.hex, [s.hex])}><Copy size={18} /></button>
              <button className="icon-btn" aria-label={`Remove color ${i + 1}, ${s.hex}`} title="Remove" disabled={slots.length <= MIN}
                onClick={() => { commit(slots.filter((x) => x.key !== s.key)); if (editing === s.key) setEditing(null); }}><Trash2 size={18} /></button>
            </div>
            <button aria-expanded={editing === s.key} aria-controls="color-editor" aria-label={`Edit color ${i + 1}, ${s.hex}`} onClick={() => setEditing(editing === s.key ? null : s.key)}
              className="title hex min-h-11 rounded-[2px] px-2 text-left text-base underline decoration-current/40 underline-offset-4 hover:decoration-current lg:text-[clamp(0.9rem,1.35vw,1.375rem)]">{s.hex}</button>
          </div>
        ))}
      </div>

      <div className="wrap">
        {current && (
          <section id="color-editor" aria-label={`Edit ${current.hex}`} className="grid gap-5 border-b border-line py-6 sm:grid-cols-[9rem_minmax(0,26rem)_auto]">
            <span className="edged min-h-16" style={{ background: current.hex }} aria-hidden />
            <ColorPicker key={current.key} value={current.hex} onChange={(hex) => edit(current.key, hex)} />
            <button className="btn self-end justify-self-start" onClick={() => setEditing(null)}>Done</button>
          </section>
        )}

        <div className="flex flex-wrap items-center gap-2 py-5">
          <button className="btn btn-solid" onClick={generate} disabled={allLocked}><RefreshCw size={17} />Regenerate</button>
          <label className="flex items-center">
            <span className="sr-only">Harmony rule</span>
            <select className="field w-auto pr-8" value={harmony} onChange={(e) => setHarmony(e.target.value as Harmony | 'any')}>
              <option value="any">Any harmony</option>
              {HARMONY_KEYS.map((h) => <option key={h} value={h}>{HARMONIES[h].label}</option>)}
            </select>
          </label>
          <button className="btn" onClick={() => recolor(nudge(colors, locked))} disabled={allLocked}><Wand2 size={17} />Small variation</button>
          <button className="btn" onClick={() => commit([...slots, ...toSlots([suggestAddition(colors)])])} disabled={slots.length >= MAX}><Plus size={17} />Add color</button>
          <button className="btn" onClick={undo} disabled={!history.length}><Undo2 size={17} />Undo</button>
          <button className="btn" onClick={() => copy(colors.join(', '), 'all HEX values', colors)}><Copy size={17} />Copy palette</button>
        </div>
        {allLocked && <p className="pb-4 text-mute">Every color is locked. Unlock at least one to generate something new.</p>}

        <form className="flex max-w-xl flex-wrap items-end gap-2 border-t border-line pt-5" onSubmit={(e) => { e.preventDefault(); save(); }}>
          <label className="min-w-0 flex-1 basis-52 text-sm">
            <span className="mb-1.5 block font-semibold">Palette name</span>
            <input className="field" value={name} maxLength={60} onChange={(e) => setName(e.target.value)} />
          </label>
          <button className="btn btn-solid"><Save size={17} />Save palette</button>
        </form>
      </div>

      {saved.length > 0 && (
        <section className="wrap pt-16">
          <div className="mb-6 flex items-end justify-between gap-4">
            <h2 className="title text-[clamp(1.5rem,2.8vw,2.25rem)]">Your palettes</h2>
            <Link className="link" to="/favorites">See with favorites</Link>
          </div>
          <PaletteGrid palettes={saved} onDelete={(p) => { deleteCustomPalette(p.id); showToast(`Deleted ${p.name}`, p.colors); }} />
        </section>
      )}
      <section className="wrap pt-16"><h2 className="title mb-6 text-[clamp(1.5rem,2.8vw,2.25rem)]">In use</h2><SampleDesign colors={colors} /></section>
      <section className="wrap pt-16"><h2 className="title mb-6 text-[clamp(1.5rem,2.8vw,2.25rem)]">Export</h2><ExportPanel palette={{ name: name.trim() || 'Untitled', colors }} /></section>
    </div>
  );
}
