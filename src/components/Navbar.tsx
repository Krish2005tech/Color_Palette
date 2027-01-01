import { Menu, Moon, Sun, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useFavorites } from '../hooks/useFavorites';
import { useTheme } from '../hooks/useTheme';

export function Logo() {
  return (
    <span className="flex items-center gap-2.5">
      <svg viewBox="0 0 28 28" className="size-6" aria-hidden>
        <path fill="#1D3A5F" d="M0 0h28v9H0z" /><path fill="#E4572E" d="M0 9h28v7H0z" />
        <path fill="#F2B134" d="M0 16h28v5H0z" /><path fill="#76B39D" d="M0 21h28v4H0z" /><path fill="#F4EBD9" d="M0 25h28v3H0z" />
      </svg>
      <span className="title text-[1.1875rem]">Chromatic</span>
    </span>
  );
}

const LINKS = [
  ['/explore', 'Explore Palettes'], ['/moods', 'Browse by Mood'], ['/wheel', 'Color Wheel'],
  ['/playground', 'Playground'], ['/favorites', 'Favorites'], ['/about', 'About'],
] as const;

export function Navbar() {
  const [open, setOpen] = useState(false);
  const { theme, toggle } = useTheme();
  const { ids } = useFavorites();
  const { pathname } = useLocation();
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return;
    const close = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    addEventListener('keydown', close);
    return () => removeEventListener('keydown', close);
  }, [open]);

  const links = LINKS.map(([to, label]) => (
    <NavLink
      key={to}
      to={to}
      onClick={() => setOpen(false)}
      className={({ isActive }) =>
        `border-b-2 py-3 text-[0.9375rem] transition-colors lg:py-[1.1rem] ${isActive ? 'border-ink text-ink' : 'border-transparent text-mute hover:text-ink'}`}
    >
      {label}
      {to === '/favorites' && ids.length > 0 && <span className="ml-1.5 tabular-nums text-mute">{ids.length}</span>}
    </NavLink>
  ));

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-bg">
      <div className="wrap flex h-[3.75rem] items-center justify-between gap-6">
        <Link to="/" aria-label="Chromatic home"><Logo /></Link>
        <nav aria-label="Main" className="hidden items-center gap-7 lg:flex">{links}</nav>
        <div className="flex items-center">
          <button className="icon-btn" onClick={toggle} aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}>
            {theme === 'dark' ? <Sun size={19} /> : <Moon size={19} />}
          </button>
          <button className="icon-btn lg:hidden" onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="mobile-nav" aria-label="Menu">
            {open ? <X size={21} /> : <Menu size={21} />}
          </button>
        </div>
      </div>
      {open && <nav id="mobile-nav" aria-label="Main" className="wrap flex flex-col border-t border-line py-2 lg:hidden">{links}</nav>}
    </header>
  );
}
