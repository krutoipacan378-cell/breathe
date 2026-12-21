import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Screen } from '../components/Screen'
import { clock, daysWord, duration, plural } from '../lib/format'
import { currentStreak, retentionHistory, totalSeconds } from '../lib/stats'
import { Heatmap } from '../stats/Heatmap'
import { MoodHistory } from '../stats/MoodHistory'
import { RetentionChart } from '../stats/RetentionChart'
import { progressStore } from '../store/progress'

export function Stats() {
  const { sessions } = progressStore.use()
  const streak = currentStreak(sessions)
  const retentions = retentionHistory(sessions)

  if (sessions.length === 0) {
    return (
      <Screen title="Статистика">
        <h1 className="title pt-4 lg:pt-6">Здесь появятся твои сессии</h1>
        <p className="mt-3 text-secondary">Начни с трёх минут.</p>
        <Link to="/practice/coherent" className="btn btn-primary mt-8">Подышать</Link>
      </Screen>
    )
  }

  return (
    <Screen title="Статистика">
      <header className="relative pt-4 lg:pt-6">
        {streak > 0 ? (
          <h1 className="flex items-end gap-4" aria-label={`${streak} ${daysWord(streak)} подряд`}>
            <span aria-hidden className="stat-hero relative isolate">
              <span className="stat-hero-glow">{streak}</span>{streak}
            </span>
            <span aria-hidden className="greeting pb-[0.32em] leading-none">{daysWord(streak)}<br />подряд</span>
          </h1>
        ) : <h1 className="greeting">Продолжим?</h1>}
      </header>

      <dl className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4">
        <Figure label="Всего" value={duration(totalSeconds(sessions))} category="relax" />
        <Figure label={plural(sessions.length, 'сессия', 'сессии', 'сессий')} value={String(sessions.length)} category="sleep" />
        {retentions.length > 0 && (
          <Figure label="Рекорд задержки" value={clock(Math.max(...retentions.map((r) => r.best)))} category="energy" />
        )}
      </dl>

      <div className="mt-10 grid gap-x-16 gap-y-12 lg:grid-cols-2">
        <Panel title="Календарь" wide><Heatmap sessions={sessions} /></Panel>
        <Panel title="Задержки в Виме Хофе">
          {retentions.length > 0 ? <RetentionChart points={retentions} /> : (
            <p className="text-secondary">
              Пройди раунд <Link className="underline underline-offset-4" to="/practice/wim-hof">метода Вима Хофа</Link>, и задержки сохранятся здесь.
            </p>
          )}
        </Panel>
        <Panel title="Самочувствие"><MoodHistory sessions={sessions} /></Panel>
      </div>
    </Screen>
  )
}

/** Одно число крупно, подпись мелко. */
const Figure = ({ label, value, category }: { label: string; value: string; category: string }) => (
  <div data-category={category} className="glass relative isolate flex min-h-[112px] flex-col-reverse justify-end gap-1 overflow-hidden rounded-card p-4 last:odd:col-span-2 md:p-5 md:last:odd:col-span-1">
    <span aria-hidden className="atmos -z-10" />
    <dt className="small text-secondary first-letter:uppercase">{label}</dt>
    <dd className="num whitespace-nowrap font-display text-[34px] font-normal leading-none md:text-[46px]">{value}</dd>
  </div>
)

const Panel = ({ title, wide = false, children }: { title: string; wide?: boolean; children: ReactNode }) => (
  <section className={wide ? 'lg:col-span-2' : ''}>
    <h2 className="heading mb-4">{title}</h2>
    {children}
  </section>
)
