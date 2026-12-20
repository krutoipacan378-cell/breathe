import { Link } from 'react-router-dom'
import type { Practice } from '../data/types'
import { practiceLength } from '../lib/practice'
import { BreathLine, glyphOf } from './BreathLine'
import { FavoriteButton } from './FavoriteButton'

export const DIFFICULTY = { 1: 'Легко', 2: 'Средне', 3: 'Для опытных' } as const

/** Карточка библиотеки: вместо иконки линия самого дыхания. */
export function PracticeCard({ practice }: { practice: Practice }) {
  return (
    <article data-category={practice.category} className="pressable glass relative flex flex-col rounded-card p-5 pb-4">
      <div className="flex items-start justify-between gap-2">
        <h3 className="name pt-1.5">
          {/* Ссылка растянута на всю карточку, сердечко лежит выше. */}
          <Link to={`/practice/${practice.id}`} className="after:absolute after:inset-0 after:rounded-card">
            {practice.title}
          </Link>
        </h3>
        <div className="relative z-[1] -mr-2.5 -mt-1.5"><FavoriteButton id={practice.id} title={practice.title} /></div>
      </div>
      <p className="mb-5 max-w-[30ch] text-[15px] leading-normal text-secondary">{practice.why}</p>
      <BreathLine phases={glyphOf(practice)} className="mt-auto h-11" />
      <p className="small num mt-4 flex justify-between text-muted">
        <span>{practiceLength(practice)}</span>
        <span>{DIFFICULTY[practice.difficulty]}</span>
      </p>
    </article>
  )
}

/** Компактная строка для главной. */
export function PracticeRow({ practice, detail }: { practice: Practice; detail?: string }) {
  return (
    <Link
      to={`/practice/${practice.id}`} data-category={practice.category}
      className="row flex min-h-[76px] items-center gap-4 rounded-card px-4 py-3 -mx-4"
    >
      <span className="min-w-0 flex-1">
        <span className="name block">{practice.title}</span>
        <span className="small num mt-1 block text-secondary">{detail ?? practiceLength(practice)}</span>
      </span>
      <BreathLine phases={glyphOf(practice)} className="h-9 w-24 flex-none md:w-36" />
    </Link>
  )
}
