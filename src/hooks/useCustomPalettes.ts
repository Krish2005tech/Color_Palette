import type { Palette } from '../data/palettes';
import { normalizeHex, paletteFamilies } from '../utils/colorUtils';
import { createStore } from '../utils/store';

const isPaletteList = (v: unknown): v is Palette[] =>
  Array.isArray(v) && v.every((p) =>
    p && typeof p.id === 'string' && typeof p.name === 'string' && typeof p.description === 'string'
    && Array.isArray(p.colors) && p.colors.length > 0
    && p.colors.every((c: unknown) => typeof c === 'string' && normalizeHex(c))
    && [p.moods, p.aesthetics, p.useCases, p.colorFamilies].every(Array.isArray));

export const customStore = createStore<Palette[]>('custom-palettes', [], isPaletteList);

export function saveCustomPalette(name: string, colors: string[]): Palette {
  const palette: Palette = {
    id: `custom-${Date.now().toString(36)}`,
    name,
    colors,
    description: 'Made in the playground and saved in this browser.',
    category: 'Yours',
    moods: [],
    aesthetics: [],
    useCases: [],
    colorFamilies: paletteFamilies(colors),
    custom: true,
  };
  customStore.set([palette, ...customStore.get()]);
  return palette;
}

export const deleteCustomPalette = (id: string) => customStore.set(customStore.get().filter((p) => p.id !== id));
export const useCustomPalettes = () => customStore.use();
