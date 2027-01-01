import { Link } from 'react-router-dom';
import { EmptyState } from '../components/EmptyState';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export function NotFound({ what = 'page' }: { what?: 'page' | 'palette' }) {
  useDocumentTitle(what === 'page' ? 'Page not found' : 'Palette not found');
  return (
    <div className="wrap pt-10">
      <EmptyState title={`We can’t find that ${what}`}>
        <p>{what === 'palette' ? 'It may have been saved in a different browser, or deleted.' : 'The link may be out of date.'}</p>
        <Link className="btn btn-solid text-bg" to="/explore">Explore palettes</Link>
      </EmptyState>
    </div>
  );
}
