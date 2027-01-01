import type { ReactNode } from 'react';

/** Blank chips waiting for color. */
export function EmptyState({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="grid gap-8 py-10 sm:grid-cols-[11rem_1fr] sm:items-center">
      <div className="flex h-56 w-44 flex-col border border-dashed border-strong" aria-hidden>
        {[0, 1, 2, 3, 4].map((i) => <span key={i} className="flex-1 border-b border-dashed border-strong last:border-0" />)}
      </div>
      <div>
        <h2 className="title text-2xl sm:text-3xl">{title}</h2>
        <div className="mt-3 max-w-[52ch] space-y-5 text-mute">{children}</div>
      </div>
    </div>
  );
}
