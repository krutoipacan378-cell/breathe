import { Fragment, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Icon } from '../components/Icon'
import { Orb, orbScale } from '../components/Orb'
import { Horizon, PracticeCard } from '../components/PracticeCard'
import { Screen } from '../components/Screen'
import { CourseShelf } from '../features/CourseShelf'
import { QuickStart } from '../features/QuickStart'
import { MOODS, POPULAR } from '../data/practices'
import { levelAt } from '../engine/easing'
import type { PhaseKind } from '../engine/types'
import { dayPart } from '../lib/dates'
import { useReducedMotionSetting } from '../lib/motion'
import { isAllowedAmount, practiceLength } from '../lib/practice'
import { usePractices } from '../store/custom'
import { progressStore } from '../store/progress'

/** Вход со вдохом бывает один раз за открытие приложения. */
let introPlayed = false

const GREETING = { morning: 'Доброе утро', day: 'Добрый день', evening: 'Добрый вечер', night: 'Не спится?' }

export function Home() {
  const practices = usePractices()
  const { last, favorites } = progressStore.use()
  const find = (id: string) => practices.find((p) => p.id === id)
  const lastPractice = last && find(last.practiceId)
  const loved = favorites.map(find).filter((p) => p !== undefined)
  // Облако идёт последним: при нечётном числе настроений ему достаётся вся ширина.
  const moods = [...MOODS.filter((m) => m.id !== 'float'), ...MOODS.filter((m) => m.id === 'float')]
  const reduced = useReducedMotionSetting()
  const [intro] = useState(() => !introPlayed && !reduced)
  useEffect(() => { introPlayed = true }, [])
  const glow = useRef<HTMLSpanElement>(null)
  const greeting = GREETING[dayPart(new Date())]
  const popular = POPULAR.map(find)
    .filter((p) => p !== undefined)
    .filter((p) => p !== lastPractice && !loved.includes(p))

  return (
    <Screen title="Breathe">
      <div className="relative z-10 flex justify-end lg:hidden">
        <Link to="/settings" aria-label="Настройки" className="icon-btn -mr-3"><Icon name="settings" /></Link>
      </div>
      <div className={`grid gap-x-16 lg:grid-cols-[5fr_7fr] ${intro ? 'intro' : ''}`}>
        <header className="relative pt-0 text-center md:pt-[72px] md:text-left flat:pt-2 flat:text-left lg:pt-6">
          {/* Орб — солнце этой страницы: на телефоне над приветствием, на широком экране под ним. */}
          <div className="hero-orb pointer-events-none relative mx-auto -mt-6 mb-10 w-fit [--d:min(62vw,280px)] md:absolute md:-top-8 md:right-4 md:m-0 md:[--d:220px] flat:absolute flat:right-0 flat:top-0 flat:m-0 flat:[--d:150px] lg:static lg:order-last lg:ml-6 lg:mt-[300px] lg:[--d:400px]">
            <div className="intro-orb"><RestingOrb glow={glow} /></div>
          </div>
          <div className="relative lg:absolute lg:top-6">
            <h1 className="greeting-hero relative isolate" aria-label={greeting}>
              {/* Свечение дышит вместе с орбом. */}
              <span ref={glow} aria-hidden className="greeting-glow">{greeting}</span>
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
            <p className="intro-rise mt-3 text-[17px] text-secondary lg:text-[19px] lg:text-primary" style={{ '--i': 8 } as React.CSSProperties}>Как ты сейчас?</p>
          </div>
        </header>

        <div className="mt-12 grid gap-3 md:gap-4 lg:mt-6">
        <ul className="grid grid-cols-2 gap-3 md:gap-4">
          {moods.map(({ id, label, practiceId }, i) => {
            const practice = find(practiceId)!
            return (
              <li key={id} className="intro-rise grid last:odd:col-span-2" style={{ '--i': 10 + i * 2 } as React.CSSProperties}>
                <Link
                  to={`/practice/${practiceId}`} data-category={practice.category}
                  className="window pressable glass relative isolate min-h-[148px] rounded-card p-4 md:min-h-[184px] md:p-6"
                >
                  <Horizon practice={practice} live className="h-[58px] md:h-[76px]" />
                  <span className="block font-display text-[25px] font-medium leading-[1.05] md:max-w-none md:text-[30px]">{label}</span>
                </Link>
              </li>
            )
          })}
        </ul>
        <div className="intro-rise" style={{ '--i': 22 } as React.CSSProperties}><QuickStart /></div>
        </div>
      </div>

      <div className="mt-12 grid gap-12 lg:mt-16">
        {last && lastPractice && (
          <section data-category={lastPractice.category}>
            <h2 className="heading mb-4">Продолжить</h2>
            <Link
              to={`/practice/${lastPractice.id}`}
              className="pressable glass relative isolate flex min-h-[120px] items-start justify-between gap-4 rounded-card p-5 md:p-6"
            >
              <Horizon practice={lastPractice} live className="h-14" />
              <span className="name">{lastPractice.title}</span>
              <span className="num pt-1 text-[15px] text-secondary">
                {practiceLength(lastPractice, isAllowedAmount(lastPractice, last.amount) ? last.amount : undefined)}
              </span>
            </Link>
          </section>
        )}
        <CourseShelf />
        {loved.length > 0 && <PracticeShelf title="Избранное" practices={loved} />}
        {popular.length > 0 && <PracticeShelf title="Популярное" practices={popular} />}
      </div>
    </Screen>
  )
}

/** Полка карточек: на телефоне листается вбок, на широком экране стоит сеткой. */
function PracticeShelf({ title, practices }: { title: string; practices: ReturnType<typeof usePractices> }) {
  return (
    <section className="min-w-0">
      <h2 className="heading mb-4">{title}</h2>
      <ul className="no-scrollbar -mx-5 flex snap-x scroll-px-5 gap-3 overflow-x-auto px-5 md:-mx-10 md:scroll-px-10 md:px-10 lg:mx-0 lg:grid lg:grid-cols-4 lg:gap-4 lg:overflow-visible lg:px-0">
        {practices.map((p) => (
          <li key={p.id} className="flex w-[264px] flex-none snap-start only:w-full lg:w-auto lg:only:w-auto"><PracticeCard practice={p} /></li>
        ))}
      </ul>
    </section>
  )
}

/** Орб на главной дышит когерентно, 5,5 на 5,5: можно просто дышать вместе с ним. */
function RestingOrb({ glow }: { glow: React.RefObject<HTMLSpanElement | null> }) {
  const scale = useRef<HTMLDivElement>(null)
  const [kind, setKind] = useState<PhaseKind>('inhale')
  const reduced = useReducedMotionSetting()

  useEffect(() => {
    if (reduced) {
      scale.current?.style.setProperty('transform', 'scale(.84)')
      glow.current?.style.setProperty('opacity', '.35')
      return
    }
    const begin = performance.now()
    let raf = requestAnimationFrame(function loop(now) {
      raf = requestAnimationFrame(loop)
      const t = (Math.max(0, now - begin) / 5500) % 2
      const inhale = t < 1
      setKind(inhale ? 'inhale' : 'exhale')
      const level = inhale ? levelAt(0, 1, t) : levelAt(1, 0, t - 1)
      scale.current?.style.setProperty('transform', `scale(${orbScale(level)})`)
      glow.current?.style.setProperty('opacity', String(0.12 + 0.5 * level))
    })
    return () => cancelAnimationFrame(raf)
  }, [reduced, glow])

  return <Orb kind={kind} fade={1.6} scaleRef={scale} />
}
