import { useSearchParams } from 'react-router-dom'
import { Link } from 'react-router-dom'
import { PracticeCard } from '../components/PracticeCard'
import { Screen } from '../components/Screen'
import { CATEGORIES } from '../data/practices'
import type { Practice } from '../data/types'
import { usePractices } from '../store/custom'
import { progressStore } from '../store/progress'

const FILTERS = [
  { id: 'all', title: 'Все' },
  ...CATEGORIES,
  { id: 'favorites', title: 'Избранное' },
  { id: 'custom', title: 'Мои практики' },
]

const EMPTY: Record<string, string> = {
  favorites: 'Нажми на сердечко у практики, и она появится здесь.',
  custom: 'Здесь будут практики, которые ты соберёшь в конструкторе.',
}

export function Library() {
  const [params, setParams] = useSearchParams()
  const { favorites } = progressStore.use()
  const practices = usePractices()
  const filter = FILTERS.find((f) => f.id === params.get('filter'))?.id ?? 'all'

  const groups =
    filter === 'all'
      ? FILTERS.slice(1)
          .filter((f) => f.id !== 'favorites')
          .map((f) => ({ ...f, items: practices.filter((p) => p.category === f.id) }))
          .filter((g) => g.items.length > 0)
      : [{
          id: filter, title: '',
          items: practices.filter((p) => (filter === 'favorites' ? favorites.includes(p.id) : p.category === filter)),
        }]
  const count = groups.reduce((n, g) => n + g.items.length, 0)

  return (
    <Screen title="Практики">
      <h1 className="cover-title pt-4 lg:pt-6">Практики</h1>
      <div
        role="group" aria-label="Категория"
        className="no-scrollbar sticky top-0 z-10 -mx-5 mt-3 flex gap-2 overflow-x-auto px-5 py-3 md:-mx-10 md:px-10 lg:static lg:mx-0 lg:px-0"
      >
        {FILTERS.map(({ id, title }) => (
          <button
            key={id} type="button" className="chip glass-blur flex-none" aria-pressed={id === filter}
            onClick={(e) => {
              setParams(id === 'all' ? {} : { filter: id }, { replace: true, preventScrollReset: true })
              e.currentTarget.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' })
            }}
          >
            {title}
          </button>
        ))}
      </div>
      <p role="status" className="sr-only">Практик: {count}</p>

      {groups.map((group) => (
        <section key={group.id} data-category={group.id === 'all' || group.id === 'favorites' ? undefined : group.id} className="mt-9 first-of-type:mt-5">
          {group.title && <h2 className="heading mb-4 flex items-center gap-3"><i aria-hidden className="cat-dot" />{group.title}</h2>}
          {group.items.length > 0 ? <Grid items={group.items} /> : (
            <div className="py-12">
              <p className="max-w-[36ch] text-secondary">{EMPTY[group.id]}</p>
              {group.id === 'custom' && <Link to="/create" className="btn btn-primary mt-6">Создать практику</Link>}
            </div>
          )}
        </section>
      ))}
    </Screen>
  )
}

const Grid = ({ items }: { items: Practice[] }) => (
  <ul className="grid gap-3 md:grid-cols-2 md:gap-4 lg:grid-cols-3">
    {items.map((p) => <li key={p.id} className="grid"><PracticeCard practice={p} /></li>)}
  </ul>
)
