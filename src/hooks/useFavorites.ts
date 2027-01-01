import { useMemo } from 'react';
import { PALETTE_BY_ID, type Palette } from '../data/palettes';
import { createStore } from '../utils/store';
import { customStore } from './useCustomPalettes';

const isIdList = (v: unknown): v is string[] => Array.isArray(v) && v.every((x) => typeof x === 'string');
const store = createStore<string[]>('favorites', [], isIdList);

export function useFavorites() {
  const ids = store.use();
  return useMemo(() => {
    const set = new Set(ids);
    return {
      /** Most recently saved first. */
      ids,
      has: (id: string) => set.has(id),
      /** Returns true if the palette is now a favorite. */
      toggle(id: string) {
        const current = store.get();
        const adding = !current.includes(id);
        store.set(adding ? [id, ...current] : current.filter((x) => x !== id));
        return adding;
      },
    };
  }, [ids]);
}

/** Looks up a palette from the collection or the ones saved in this browser. */
export const findPalette = (id: string | null | undefined): Palette | undefined =>
  id ? PALETTE_BY_ID.get(id) ?? customStore.get().find((p) => p.id === id) : undefined;
