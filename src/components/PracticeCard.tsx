import { Link } from 'react-router-dom'
import type { Practice } from '../data/types'
import { practiceLength } from '../lib/practice'
import { BreathLine, glyphOf } from './BreathLine'
import { FavoriteButton } from './FavoriteButton'

export const DIFFICULTY = { 1: 'Легко', 2: 'Средне', 3: 'Для опытных' } as const

/** Карточка-пейзаж: линия дыхания лежит внизу как горизонт, над ней текст. */
export function PracticeCard({ practice }: { practice: Practice }) {
  return (
    <article data-category={practice.category} className="pressable glass relative isolate flex w-full flex-col rounded-card p-5 pb-[84px]">
      <Horizon practice={practice} className="h-[68px]" />
      <div className="flex items-start justify-between gap-2">
        <h3 className="name pt-1.5">
          {/* Ссылка растянута на всю карточку, сердечко лежит выше. */}
          <Link to={`/practice/${practice.id}`} className="after:absolute after:inset-0 after:rounded-card">
            {practice.title}
          </Link>
        </h3>
        <div className="relative z-[1] -mr-2.5 -mt-1.5"><FavoriteButton id={practice.id} title={practice.title} /></div>
      </div>
      <p className="mt-1 max-w-[30ch] text-[15px] leading-normal text-secondary">{practice.why}</p>
      <p className="small num mt-auto flex justify-between pt-3 text-muted">
        <span>{practiceLength(practice)}</span>
        <span>{DIFFICULTY[practice.difficulty]}</span>
      </p>
    </article>
  )
}

/** Компактная строка. */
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

/** Свет категории и линия дыхания от края до края. Родителю нужны relative и isolate. */
export function Horizon({ practice, className = '', live = false }: { practice: Practice; className?: string; live?: boolean }) {
  return (
    <div aria-hidden className="atmos -z-10">
      <BreathLine phases={glyphOf(practice)} bleed dot={live} className={`!absolute inset-x-0 bottom-0 ${className}`} />
    </div>
  )
}
