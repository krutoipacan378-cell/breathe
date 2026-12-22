import { Fragment, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Icon } from '../components/Icon'
import { LiveOrb } from '../components/LiveOrb'
import { PracticeCard, useCover } from '../components/PracticeCard'
import { Screen } from '../components/Screen'
import { CourseShelf } from '../features/CourseShelf'
import { QuickStart } from '../features/QuickStart'
import { MOODS, POPULAR } from '../data/practices'
import type { Practice } from '../data/types'
import type { PhaseSpec } from '../engine/types'
import { dayPart } from '../lib/dates'
import { useReducedMotionSetting } from '../lib/motion'
import { isAllowedAmount, practiceLength } from '../lib/practice'
import { usePractices } from '../store/custom'
import { progressStore } from '../store/progress'

/** Вход со вдохом бывает один раз за открытие приложения. */
let introPlayed = false

/** Когерентное дыхание, 5,5 на 5,5: можно просто дышать вместе с главной. */
const RESTING: PhaseSpec[] = [{ kind: 'inhale', seconds: 5.5 }, { kind: 'exhale', seconds: 5.5 }]

const GREETING = { morning: 'Доброе утро', day: 'Добрый день', evening: 'Добрый вечер', night: 'Не спится?' }

export function Home() {
  const practices = usePractices()
  const { last, favorites } = progressStore.use()
  const find = (id: string) => practices.find((p) => p.id === id)
  const lastPractice = last && find(last.practiceId)
  const loved = favorites.map(find).filter((p) => p !== undefined)
  const reduced = useReducedMotionSetting()
  const [intro] = useState(() => !introPlayed && !reduced)
  useEffect(() => { introPlayed = true }, [])
  const greeting = GREETING[dayPart(new Date())]
  const popular = POPULAR.map(find)
    .filter((p) => p !== undefined)
    .filter((p) => p !== lastPractice && !loved.includes(p))

  return (
    <Screen title="Breathe">
      <div className="relative z-10 flex justify-end lg:hidden">
        <Link to="/settings" aria-label="Настройки" className="icon-btn -mr-3"><Icon name="settings" /></Link>
      </div>
      <div className={intro ? 'intro' : ''}>
        <header className="text-center">
          <div className="pointer-events-none mx-auto mt-1 w-fit [--d:min(56vw,230px)] md:[--d:250px] flat:[--d:32svh] lg:-mt-2 lg:[--d:min(34svh,320px)]">
            <LiveOrb phases={RESTING} quiet={0.12} shade={0.6} />
          </div>
          <h1 className="greeting-hero mt-12 md:mt-14 flat:mt-8 flat:text-[64px]" aria-label={greeting}>
            <span aria-hidden>
              {/* Слова не рвутся: буквы проявляются по одной внутри целого слова. */}
              {greeting.split(' ').map((word, w, words) => {
                const offset = words.slice(0, w).join(' ').length + (w ? 1 : 0)
                return (
                  <Fragment key={w}>
                    <span className="inline-block whitespace-nowrap">
                      {[...word].map((char, i) => (
                        <span key={i} className="intro-char" style={{ '--i': offset + i } as React.CSSProperties}>{char}</span>
                      ))}
                    </span>
                    {w < words.length - 1 && ' '}
                  </Fragment>
                )
              })}
            </span>
          </h1>
          <p className="intro-rise mt-4 text-[18px] md:text-[20px]" style={{ '--i': 8 } as React.CSSProperties}>Как ты сейчас?</p>
        </header>

        <ul className="doors mt-8 md:mt-10">
          {MOODS.map(({ id, label, practiceId }, i) => (
            <li key={id} className="intro-rise" style={{ '--i': 10 + i * 2 } as React.CSSProperties}>
              <Door practice={find(practiceId)!} label={label} />
            </li>
          ))}
        </ul>
        <div className="intro-rise mt-2 md:mt-3" style={{ '--i': 22 } as React.CSSProperties}><QuickStart /></div>
      </div>

      <div className="mt-16 grid gap-16 lg:mt-24 lg:gap-24">
        {last && lastPractice && (
          <section data-category={lastPractice.category}>
            <h2 className="heading mb-5">Продолжить</h2>
            <Continue practice={lastPractice} amount={last.amount} />
          </section>
        )}
        <CourseShelf />
        {loved.length > 0 && <PracticeShelf title="Избранное" practices={loved} />}
        {popular.length > 0 && <PracticeShelf title="Популярное" practices={popular} />}
      </div>
    </Screen>
  )
}

/** Сколько афиш в ряду: полка всегда заполнена до края. */
const SHELF: Record<number, string> = { 2: 'lg:grid-cols-2', 3: 'lg:grid-cols-3', 4: 'lg:grid-cols-4' }

/** Полка карточек: на телефоне листается вбок, на широком экране стоит сеткой. */
function PracticeShelf({ title, practices }: { title: string; practices: ReturnType<typeof usePractices> }) {
  return (
    <section className="min-w-0">
      <h2 className="heading mb-5">{title}</h2>
      {practices.length === 1 ? <Continue practice={practices[0]!} /> : (
      <ul className={`no-scrollbar -mx-5 flex snap-x scroll-px-5 gap-3 overflow-x-auto px-5 md:-mx-10 md:scroll-px-10 md:px-10 lg:mx-0 lg:grid lg:gap-3 lg:overflow-visible lg:px-0 ${SHELF[practices.length] ?? 'lg:grid-cols-5'}`}>
        {practices.map((p) => (
          <li key={p.id} className="flex w-[256px] flex-none snap-start lg:w-auto"><PracticeCard practice={p} shape={practices.length === 2 ? 'lg:aspect-[16/9]' : practices.length === 3 ? 'lg:aspect-[5/4]' : ''} /></li>
        ))}
      </ul>
      )}
    </section>
  )
}

/** Дверь в комнату со своим светом: за ней практика под это состояние. */
function Door({ practice, label }: { practice: Practice; label: string }) {
  return (
    <Link
      to={`/practice/${practice.id}`} data-category={practice.category} data-side="left"
      style={useCover(practice)} className="door cover pressable"
    >
      <span className="font-display text-[27px] font-medium leading-none tracking-[-0.02em] md:text-[25px] md:leading-[0.98] lg:text-[34px]">{label}</span>
    </Link>
  )
}

/** Одна практика во всю ширину. */
function Continue({ practice, amount }: { practice: Practice; amount?: number }) {
  return (
    <Link
      to={`/practice/${practice.id}`} data-side="left" style={{ ...useCover(practice), '--at': '82% 50%' } as React.CSSProperties}
      className="cover pressable flex min-h-[148px] flex-col justify-center gap-2 rounded-panel px-6 md:min-h-[200px] md:px-10"
    >
      <span className="font-display text-[34px] leading-none tracking-[-0.025em] md:text-[56px]">{practice.title}</span>
      <span className="num text-secondary">{practiceLength(practice, amount && isAllowedAmount(practice, amount) ? amount : undefined)}</span>
    </Link>
  )
}
