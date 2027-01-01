# Chromatic

Color palette discovery for designers: 136 hand-picked palettes with natural-language search, a playground, a harmony wheel, a WCAG contrast checker and exports. Runs entirely in the browser.

```bash
npm install
npm run dev      # local development
npm test         # dataset, color math, search and export tests
npm run build    # typecheck, then build to dist/
```

- **Add a palette:** append a row to `src/data/palettes.ts`. Color families are worked out from the hex values. The tests reject near-duplicates.
- **Teach search a word:** edit `src/data/keywords.ts`.
- **Hosting:** routes are real URLs, so point unknown paths at `index.html` on your static host.
