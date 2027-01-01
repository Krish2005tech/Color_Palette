import { useEffect } from 'react';
import { createStore } from '../utils/store';

type Theme = 'light' | 'dark' | 'system';
const store = createStore<Theme>('theme', 'system', (v): v is Theme => v === 'light' || v === 'dark' || v === 'system');
const systemTheme = () => (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');

/** Follows the system until the visitor picks a side. */
export function useTheme() {
  const saved = store.use();
  const theme = saved === 'system' ? systemTheme() : saved;
  useEffect(() => { document.documentElement.dataset.theme = theme; }, [theme]);
  return { theme, toggle: () => store.set(theme === 'dark' ? 'light' : 'dark') };
}
