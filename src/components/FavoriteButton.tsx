import { Heart } from 'lucide-react';
import type { Palette } from '../data/palettes';
import { useFavorites } from '../hooks/useFavorites';
import { showToast } from './Toast';

export function FavoriteButton({ palette, labelled }: { palette: Palette; labelled?: boolean }) {
  const { has, toggle } = useFavorites();
  const saved = has(palette.id);
  const click = () => showToast(toggle(palette.id) ? `Saved ${palette.name}` : `Removed ${palette.name}`, palette.colors);
  const icon = <Heart size={18} className={saved ? 'fill-heart text-heart' : ''} aria-hidden />;
  return labelled ? (
    <button className="btn" onClick={click} aria-pressed={saved}>{icon}{saved ? 'In favorites' : 'Add to favorites'}</button>
  ) : (
    <button className="icon-btn" onClick={click} aria-pressed={saved} aria-label={`Favorite ${palette.name}`}>{icon}</button>
  );
}
