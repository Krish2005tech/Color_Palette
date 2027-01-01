import { useSyncExternalStore } from 'react';

const PREFIX = 'chromatic:';

/** A value kept in LocalStorage, shared by every component and every open tab. */
export function createStore<T>(key: string, fallback: T, isValid: (value: unknown) => value is T) {
  const storageKey = PREFIX + key;
  const listeners = new Set<() => void>();
  const read = (): T => {
    try {
      const value: unknown = JSON.parse(localStorage.getItem(storageKey) ?? 'null');
      return isValid(value) ? value : fallback;
    } catch {
      return fallback;
    }
  };
  let current = read();
  const emit = () => listeners.forEach((l) => l());

  window.addEventListener('storage', (e) => {
    if (e.key === storageKey || e.key === null) {
      current = read();
      emit();
    }
  });

  const subscribe = (listener: () => void) => {
    listeners.add(listener);
    return () => { listeners.delete(listener); };
  };
  const get = () => current;
  return {
    get,
    set(next: T) {
      current = next;
      try {
        localStorage.setItem(storageKey, JSON.stringify(next));
      } catch {
        // Storage is full or blocked (private mode). The value still works until the tab closes.
      }
      emit();
    },
    use: () => useSyncExternalStore(subscribe, get),
  };
}
