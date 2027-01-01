import { formatHsl, formatRgb } from './colorUtils';
import { roleEntries } from './roles';

export interface Exportable { name: string; colors: string[] }

export const slugify = (name: string) =>
  name.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'palette';

const comment = (name: string) => name.replace(/\*\//g, '');

export const toCss = ({ name, colors }: Exportable) =>
  `/* ${comment(name)} */\n:root {\n${roleEntries(colors).map((e) => `  --color-${e.role}: ${e.hex};`).join('\n')}\n}\n`;

export const toJson = ({ name, colors }: Exportable) =>
  `${JSON.stringify(
    { name, colors: roleEntries(colors).map((e) => ({ ...e, rgb: formatRgb(e.hex), hsl: formatHsl(e.hex) })) },
    null,
    2,
  )}\n`;

export const toTailwind = ({ name, colors }: Exportable) =>
  `/** ${comment(name)} */
/** @type {import('tailwindcss').Config} */
export default {
  theme: {
    extend: {
      colors: {
${roleEntries(colors).map((e) => `        '${e.role}': '${e.hex}',`).join('\n')}
      },
    },
  },
};
`;

export const toTailwindTheme = ({ name, colors }: Exportable) =>
  `/* ${comment(name)} */\n@theme {\n${roleEntries(colors).map((e) => `  --color-${e.role}: ${e.hex};`).join('\n')}\n}\n`;

export const toHexList = ({ colors }: Exportable) => `${colors.join('\n')}\n`;

export const EXPORT_FORMATS = [
  { id: 'css', label: 'CSS variables', suffix: '.css', mime: 'text/css', build: toCss },
  { id: 'json', label: 'JSON', suffix: '.json', mime: 'application/json', build: toJson },
  { id: 'tailwind', label: 'Tailwind config', suffix: '.tailwind.config.js', mime: 'text/javascript', build: toTailwind },
  { id: 'tailwind4', label: 'Tailwind v4 theme', suffix: '.theme.css', mime: 'text/css', build: toTailwindTheme },
  { id: 'text', label: 'HEX list', suffix: '.txt', mime: 'text/plain', build: toHexList },
] as const;

export function downloadText(filename: string, content: string, mime: string) {
  const url = URL.createObjectURL(new Blob([content], { type: `${mime};charset=utf-8` }));
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
