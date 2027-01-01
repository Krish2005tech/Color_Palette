import { createBrowserRouter, Link, Outlet, RouterProvider, ScrollRestoration } from 'react-router-dom';
import { Logo, Navbar } from './components/Navbar';
import { Toaster } from './components/Toast';
import { PALETTES } from './data/palettes';
import { About } from './pages/About';
import { ColorWheel } from './pages/ColorWheel';
import { Explore } from './pages/Explore';
import { Favorites } from './pages/Favorites';
import { Home } from './pages/Home';
import { Moods } from './pages/Moods';
import { NotFound } from './pages/NotFound';
import { PaletteDetail } from './pages/PaletteDetail';
import { Playground } from './pages/Playground';

function Layout() {
  return (
    <div className="flex min-h-dvh flex-col">
      <a href="#main" className="btn btn-solid fixed top-2 left-2 z-50 -translate-y-20 focus:translate-y-0">Skip to content</a>
      <Navbar />
      <main id="main" tabIndex={-1} className="flex-1 outline-none"><Outlet /></main>
      <footer className="mt-24 border-t border-line">
        <div className="wrap flex flex-wrap items-center justify-between gap-x-10 gap-y-5 py-9">
          <Logo />
          <p className="text-sm text-mute">{PALETTES.length} palettes, picked by hand. Your favorites stay in this browser.</p>
          <nav aria-label="Footer" className="flex gap-6 text-sm">
            <Link className="link" to="/explore">Explore</Link><Link className="link" to="/playground">Playground</Link><Link className="link" to="/about">About</Link>
          </nav>
        </div>
      </footer>
      <Toaster />
      {/* Filters and searches rewrite the query string; only a new page should scroll to the top. */}
      <ScrollRestoration getKey={(location) => (location.pathname === '/explore' ? '/explore' : location.key)} />
    </div>
  );
}

const router = createBrowserRouter([
  {
    element: <Layout />,
    children: [
      { path: '/', element: <Home /> },
      { path: '/explore', element: <Explore /> },
      { path: '/moods', element: <Moods /> },
      { path: '/palette/:id', element: <PaletteDetail /> },
      { path: '/playground', element: <Playground /> },
      { path: '/wheel', element: <ColorWheel /> },
      { path: '/favorites', element: <Favorites /> },
      { path: '/about', element: <About /> },
      { path: '*', element: <NotFound /> },
    ],
  },
]);

export const App = () => <RouterProvider router={router} />;
