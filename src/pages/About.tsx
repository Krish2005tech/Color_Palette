import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { PALETTES } from '../data/palettes';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

const Row = ({ title, children }: { title: string; children: ReactNode }) => (
  <section className="grid gap-x-12 gap-y-3 border-t border-line py-8 md:grid-cols-[18rem_1fr]">
    <h2 className="title text-xl">{title}</h2>
    <div className="max-w-[64ch] space-y-4">{children}</div>
  </section>
);

export function About() {
  useDocumentTitle('About');
  return (
    <div className="wrap pt-10">
      <h1 className="display max-w-[16ch] text-[clamp(2.25rem,6vw,5rem)]">A swatch book you can talk to.</h1>
      <p className="mt-6 mb-14 max-w-[60ch] text-[1.1875rem]">
        Chromatic is {PALETTES.length} palettes, chosen by hand, and a few tools for bending them to fit. It’s for the moment when you know how something should feel but not which colors get you there.
      </p>
      <Row title="How search works">
        <p>Describe what you want in plain words. Each word is compared with palette names, moods, aesthetics, uses and descriptions, along with a list of related terms, so “premium” finds luxurious palettes and “fall” finds autumn ones.</p>
        <p>Words like dark, warm and muted are measured from the colors themselves. Names like navy or sage look for the closest match by eye. You can also search a HEX code, or rule something out: <Link className="link" to="/explore?q=vintage%20without%20red">vintage without red</Link>.</p>
        <p>There’s no AI model behind it, and nothing you type leaves your browser.</p>
      </Row>
      <Row title="How harmony works">
        <p>The <Link className="link" to="/wheel">color wheel</Link> rotates hue in HSL to find complements, triads and the rest. The <Link className="link" to="/playground">playground</Link> uses the same rules, anchored to the colors you lock, and spreads lightness evenly so a generated palette always has darks, mid-tones and lights.</p>
      </Row>
      <Row title="About contrast">
        <p>A beautiful pair of colors can still be impossible to read. Every palette page lists the WCAG contrast ratio of each pair, rounded down, so a pass is always a real pass.</p>
      </Row>
      <Row title="What’s stored">
        <p>Favorites, saved palettes, your playground draft and your theme are kept in this browser’s local storage. There are no accounts, so clearing your browser data clears them too.</p>
      </Row>
    </div>
  );
}
