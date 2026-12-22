import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import type { Practice } from '../data/types'
import { practiceCover, ramp, toCss } from '../lib/light'
import { practiceLength } from '../lib/practice'
import { settingsStore } from '../store/settings'
import { glyphOf } from './BreathLine'
import { FavoriteButton } from './FavoriteButton'

export const DIFFICULTY = { 1: 'Легко', 2: 'Средне', 3: 'Для опытных' } as const

/** Стили обложки практики: её колодец света и глубина под текстом. */
export function useCover(practice: Practice): React.CSSProperties {
  const { theme } = settingsStore.use()
  return useMemo(() => {
    const deep = ramp(practice.category, 0, theme)[6]!
    return {
      '--cover': practiceCover(practice.category, glyphOf(practice), theme),
      '--deep': toCss(deep),
    } as React.CSSProperties
  }, [practice, theme])
}

/** Карточка-афиша: кольца нарисованы ритмом практики, толщина кольца — секунды фазы. */
export function PracticeCard({ practice, shape = '' }: { practice: Practice; shape?: string }) {
  return (
    <article
      data-category={practice.category} style={useCover(practice)}
      className={`cover pressable @container flex aspect-[3/4] w-full flex-col justify-end overflow-hidden rounded-card ${shape}`}
    >
      <div className="absolute right-1 top-1 z-[2]"><FavoriteButton id={practice.id} title={practice.title} /></div>
      <div className="p-4 @[230px]:p-6">
        <h3 className="name text-[min(1.75rem,11.2cqw)]!">
          {/* Ссылка растянута на всю карточку, сердечко лежит выше. */}
          <Link to={`/practice/${practice.id}`} className="after:absolute after:inset-0 after:z-[1] after:rounded-card">
            {practice.title}
          </Link>
        </h3>
        <p className="mt-2 hidden max-w-[28ch] text-[15px] leading-[1.4] text-secondary @[230px]:block">{practice.why}</p>
        <p className="small num mt-2 flex flex-wrap justify-between gap-x-3 text-secondary @[230px]:mt-3">
          <span>{practiceLength(practice)}</span>
          <span className="hidden @[230px]:inline">{DIFFICULTY[practice.difficulty]}</span>
        </p>
      </div>
    </article>
  )
}
