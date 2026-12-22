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
          <h1 className="flex items-end gap-4 lg:gap-8" aria-label={`${streak} ${daysWord(streak)} подряд`}>
            <span aria-hidden className="stat-hero">{streak}</span>
            <span aria-hidden className="greeting pb-[0.32em] leading-none">{daysWord(streak)}<br />подряд</span>
          </h1>
        ) : <h1 className="cover-title">Продолжим?</h1>}
      </header>

      <dl className="mt-14 grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-3">
        <Figure label="Всего" value={duration(totalSeconds(sessions))} wide />
        <Figure label={plural(sessions.length, 'сессия', 'сессии', 'сессий')} value={String(sessions.length)} />
        {retentions.length > 0 && (
          <Figure label="Рекорд задержки" value={clock(Math.max(...retentions.map((r) => r.best)))} />
        )}
      </dl>

      <div className="mt-16 grid gap-x-16 gap-y-16 lg:grid-cols-2">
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
const Figure = ({ label, value, wide = false }: { label: string; value: string; wide?: boolean }) => (
  <div className={`${wide ? 'max-md:col-span-2 ' : ''}flex flex-col-reverse justify-end gap-2`}>
    <dt className="text-[15px] text-secondary first-letter:uppercase">{label}</dt>
    <dd className="num whitespace-nowrap font-display text-[44px] leading-none tracking-[-0.03em] md:text-[72px]">{value}</dd>
  </div>
)

const Panel = ({ title, wide = false, children }: { title: string; wide?: boolean; children: ReactNode }) => (
  <section className={wide ? 'lg:col-span-2' : ''}>
    <h2 className="heading mb-6">{title}</h2>
    {children}
  </section>
)
