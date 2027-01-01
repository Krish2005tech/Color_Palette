import { useEffect, useState } from 'react';

interface ToastData { id: number; message: string; colors: string[] }
let push: ((t: ToastData) => void) | undefined;
let nextId = 0;

export const showToast = (message: string, colors: string[] = []) => push?.({ id: ++nextId, message, colors });

export function Toaster() {
  const [toast, setToast] = useState<ToastData | null>(null);
  useEffect(() => {
    push = setToast;
    return () => { push = undefined; };
  }, []);
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 2200);
    return () => clearTimeout(timer);
  }, [toast]);

  return (
    <div role="status" aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-6 z-50 flex justify-center px-4">
      {toast && (
        <div key={toast.id} className="toast flex items-center gap-3 rounded-[2px] bg-ink px-4 py-3 text-[0.9375rem] font-medium text-bg shadow-lg">
          {toast.colors.length > 0 && (
            <span className="flex h-5 shrink-0 overflow-hidden" aria-hidden>
              {toast.colors.map((c, i) => <span key={i} className={toast.colors.length > 1 ? 'w-2.5' : 'w-5'} style={{ background: c }} />)}
            </span>
          )}
          {toast.message}
        </div>
      )}
    </div>
  );
}
