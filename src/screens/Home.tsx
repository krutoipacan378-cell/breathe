import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { BreathLine, glyphOf } from '../components/BreathLine'
import { Icon } from '../components/Icon'
import { Orb, orbScale } from '../components/Orb'
import { PracticeRow } from '../components/PracticeCard'
import { Screen } from '../components/Screen'
import { MOODS, POPULAR } from '../data/practices'
import { levelAt } from '../engine/easing'
import type { PhaseKind } from '../engine/types'
import { dayPart } from '../lib/dates'
import { useReducedMotionSetting } from '../lib/motion'
import { isAllowedAmount, practiceLength } from '../lib/practice'
import { usePractices } from '../store/custom'
import { progressStore } from '../store/progress'

const GREETING = { morning: 'Доброе утро', day: 'Добрый день', evening: 'Добрый вечер', night: 'Не спится?' }

export function Home() {
  const practices = usePractices()
  const { last, favorites } = progressStore.use()
  const find = (id: string) => practices.find((p) => p.id === id)
  const lastPractice = last && find(last.practiceId)
  const loved = favorites.map(find).filter((p) => p !== undefined)
  const popular = POPULAR.map(find)
    .filter((p) => p !== undefined)
    .filter((p) => p !== lastPractice && !loved.includes(p))

  return (
    <Screen title="Breathe">
      <div className="flex justify-end lg:hidden">
        <Link to="/settings" aria-label="Настройки" className="icon-btn -mr-3"><Icon name="settings" /></Link>
      </div>
      <div className="grid gap-x-16 lg:grid-cols-[5fr_7fr]">
        <header className="relative pt-16 flat:pt-2 lg:sticky lg:top-32 lg:self-start lg:pt-6">
          <div className="pointer-events-none absolute -right-[24vw] -top-2 [--d:46vw] md:-top-6 md:right-0 md:[--d:190px] lg:static lg:order-last lg:mt-36 lg:[--d:320px]">
            <RestingOrb />
          </div>
          <div className="relative lg:absolute lg:top-6">
            <h1 className="greeting">{GREETING[dayPart(new Date())]}</h1>
            <p className="mt-3 text-[17px] text-secondary">Как ты сейчас?</p>
          </div>
        </header>

        <div className="mt-9 grid gap-12 lg:mt-6">
          <ul className="glass overflow-hidden rounded-panel">
            {MOODS.map(({ id, label, practiceId }) => {
              const practice = find(practiceId)!
              return (
                <li key={id} className="border-edge not-first:border-t">
                  <Link
                    to={`/practice/${practiceId}`} data-category={practice.category}
                    className="row flex min-h-[76px] items-center gap-4 px-5 py-3 -outline-offset-4 md:min-h-[88px] md:px-7"
                  >
                    <span className="flex-1 font-display text-2xl font-medium leading-[1.1] md:text-[30px]">{label}</span>
                    <BreathLine phases={glyphOf(practice)} className="h-9 w-20 flex-none md:w-40" />
                  </Link>
                </li>
              )
            })}
          </ul>

          {last && lastPractice && (
            <section data-category={lastPractice.category}>
              <h2 className="text-[15px] font-medium text-secondary">Продолжить</h2>
              <PracticeRow
                practice={lastPractice}
                detail={practiceLength(lastPractice, isAllowedAmount(lastPractice, last.amount) ? last.amount : undefined)}
              />
            </section>
          )}

          {loved.length > 0 && <PracticeList title="Избранное" practices={loved} />}
          {popular.length > 0 && <PracticeList title="Популярное" practices={popular} />}
        </div>
      </div>
    </Screen>
  )
}

function PracticeList({ title, practices }: { title: string; practices: ReturnType<typeof usePractices> }) {
  return (
    <section>
      <h2 className="mb-1 text-[15px] font-medium text-secondary">{title}</h2>
      <ul>{practices.map((p) => <li key={p.id}><PracticeRow practice={p} /></li>)}</ul>
    </section>
  )
}

/** Орб на главной дышит когерентно, 5,5 на 5,5: можно просто дышать вместе с ним. */
function RestingOrb() {
  const scale = useRef<HTMLDivElement>(null)
  const [kind, setKind] = useState<PhaseKind>('inhale')
  const reduced = useReducedMotionSetting()

  useEffect(() => {
    if (reduced) {
      scale.current?.style.setProperty('transform', 'scale(.84)')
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
    })
    return () => cancelAnimationFrame(raf)
  }, [reduced])

  return <Orb kind={kind} fade={1.6} scaleRef={scale} />
}
