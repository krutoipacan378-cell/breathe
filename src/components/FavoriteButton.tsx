import { progressStore, toggleFavorite } from '../store/progress'
import { Icon } from './Icon'

export function FavoriteButton({ id, title }: { id: string; title: string }) {
  const active = progressStore.use().favorites.includes(id)
  return (
    <button
      type="button" className="icon-btn" aria-pressed={active} aria-label={`В избранном: ${title}`}
      onClick={() => toggleFavorite(id)}
      style={active ? { color: 'var(--accent)' } : undefined}
    >
      <Icon name="heart" filled={active} size={22} />
    </button>
  )
}
