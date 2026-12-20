import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Screen } from '../components/Screen'
import { daysWord, duration, plural } from '../lib/format'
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
      <h1 className="greeting num pt-4 lg:pt-6">
        {streak > 0 ? `${streak} ${daysWord(streak)} подряд` : 'Продолжим?'}
      </h1>
      <p className="num mt-3 text-[17px] text-secondary">
        Всего {duration(totalSeconds(sessions))} за {sessions.length} {plural(sessions.length, 'сессию', 'сессии', 'сессий')}
      </p>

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

const Panel = ({ title, wide = false, children }: { title: string; wide?: boolean; children: ReactNode }) => (
  <section className={wide ? 'lg:col-span-2' : ''}>
    <h2 className="heading mb-4">{title}</h2>
    {children}
  </section>
)
