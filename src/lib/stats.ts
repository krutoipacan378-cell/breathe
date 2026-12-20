import type { SessionRecord } from '../store/progress'
import { addDays, dayKey } from './dates'

export function secondsByDay(sessions: SessionRecord[]): Map<string, number> {
  const map = new Map<string, number>()
  for (const s of sessions) {
    const key = dayKey(new Date(s.startedAt))
    map.set(key, (map.get(key) ?? 0) + s.seconds)
  }
  return map
}

/** Дней подряд. Если сегодня ещё не дышали, вчерашняя серия сохраняется. */
export function currentStreak(sessions: SessionRecord[], today = new Date()): number {
  const days = secondsByDay(sessions)
  let cursor = days.has(dayKey(today)) ? today : addDays(today, -1)
  let streak = 0
  while (days.has(dayKey(cursor))) {
    streak++
    cursor = addDays(cursor, -1)
  }
  return streak
}

export const totalSeconds = (sessions: SessionRecord[]) =>
  sessions.reduce((acc, s) => acc + s.seconds, 0)

export interface HeatDay {
  key: string
  date: Date
  seconds: number
  /** 0 нет практики, 1..4 насыщенность. */
  intensity: number
  future: boolean
}

/** Недели (понедельник первый), последняя колонка: текущая неделя. */
export function heatmapWeeks(sessions: SessionRecord[], weeks: number, today = new Date()): HeatDay[][] {
  const days = secondsByDay(sessions)
  const monday = addDays(today, -((today.getDay() + 6) % 7))
  const todayKey = dayKey(today)
  return Array.from({ length: weeks }, (_, w) =>
    Array.from({ length: 7 }, (_, d) => {
      const date = addDays(monday, (w - weeks + 1) * 7 + d)
      const key = dayKey(date)
      const seconds = days.get(key) ?? 0
      const min = seconds / 60
      const intensity = seconds === 0 ? 0 : min < 4 ? 1 : min < 8 ? 2 : min < 15 ? 3 : 4
      return { key, date, seconds, intensity, future: key > todayKey }
    }),
  )
}

export interface RetentionPoint {
  id: string
  date: Date
  best: number
}

export const retentionHistory = (sessions: SessionRecord[]): RetentionPoint[] =>
  sessions
    .filter((s) => s.retentions.length > 0)
    .map((s) => ({ id: s.id, date: new Date(s.startedAt), best: Math.max(...s.retentions) }))
