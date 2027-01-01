import { Search, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

interface Props {
  value?: string;
  onSearch: (query: string) => void;
  /** Search while typing instead of waiting for Enter. */
  live?: boolean;
  large?: boolean;
  placeholder?: string;
}

export function SearchBar({ value = '', onSearch, live, large, placeholder = 'Search by mood, aesthetic, color, or feeling...' }: Props) {
  const [text, setText] = useState(value);
  const sent = useRef(value);
  const input = useRef<HTMLInputElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  // Follow outside changes (back button, cleared filters) without fighting the person typing.
  useEffect(() => {
    if (value !== sent.current) {
      clearTimeout(timer.current);
      sent.current = value;
      setText(value);
    }
  }, [value]);
  useEffect(() => () => clearTimeout(timer.current), []);

  const send = (query: string) => {
    clearTimeout(timer.current);
    sent.current = query;
    onSearch(query);
  };
  const change = (next: string) => {
    setText(next);
    if (!live) return;
    clearTimeout(timer.current);
    timer.current = setTimeout(() => send(next.trim()), 160);
  };

  return (
    <form role="search" onSubmit={(e) => { e.preventDefault(); send(text.trim()); }} className="relative w-full">
      <Search size={large ? 24 : 19} className={`pointer-events-none absolute top-1/2 -translate-y-1/2 text-mute ${large ? 'left-5' : 'left-3.5'}`} aria-hidden />
      <input
        ref={input}
        type="search"
        enterKeyHint="search"
        aria-label="Search palettes"
        placeholder={placeholder}
        value={text}
        onChange={(e) => change(e.target.value)}
        className={`w-full appearance-none rounded-[2px] border border-strong bg-surface text-ink text-ellipsis transition-colors placeholder:text-mute hover:border-ink [&::-webkit-search-cancel-button]:hidden ${large ? 'h-16 pr-14 pl-14 text-base sm:text-[1.1875rem]' : 'h-12 pr-12 pl-11'}`}
      />
      {text && (
        <button type="button" aria-label="Clear search" className={`icon-btn absolute top-1/2 -translate-y-1/2 ${large ? 'right-3' : 'right-1'}`}
          onClick={() => { setText(''); if (live) send(''); input.current?.focus(); }}>
          <X size={18} />
        </button>
      )}
    </form>
  );
}
