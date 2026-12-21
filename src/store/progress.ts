import { createStore } from './createStore'

export interface SessionRecord {
  id: string
  practiceId: string
  /** Название на момент сессии: своя практика может быть удалена позже. */
  title: string
  startedAt: string
  seconds: number
  completed: boolean
  retentions: number[]
  mood?: number
  note?: string
}

interface Progress {
  sessions: SessionRecord[]
  favorites: string[]
  last: { practiceId: string; amount: number } | null
  /** Пройденные дни курсов: номера с нуля. */
  courses: Record<string, number[]>
  /** Результаты теста задержки, секунды. */
  holds: HoldResult[]
}

export interface HoldResult {
  id: string
  at: string
  seconds: number
}

export const progressStore = createStore<Progress>('progress', {
  sessions: [],
  favorites: [],
  last: null,
  courses: {},
  holds: [],
})

export const saveSession = (record: SessionRecord) =>
  progressStore.set((s) => ({ sessions: [...s.sessions, record] }))

export const rateSession = (id: string, mood: number | undefined, note: string) =>
  progressStore.set((s) => ({
    sessions: s.sessions.map((r) => (r.id === id ? { ...r, mood, note: note.trim() || undefined } : r)),
  }))

export const toggleFavorite = (id: string) =>
  progressStore.set((s) => ({
    favorites: s.favorites.includes(id)
      ? s.favorites.filter((f) => f !== id)
      : [...s.favorites, id],
  }))

export const completeCourseDay = (courseId: string, day: number) =>
  progressStore.set((s) => {
    const done = s.courses[courseId] ?? []
    return done.includes(day) ? {} : { courses: { ...s.courses, [courseId]: [...done, day] } }
  })

export const saveHold = (seconds: number) =>
  progressStore.set((s) => ({
    holds: [...s.holds, { id: String(Date.now()), at: new Date().toISOString(), seconds: Math.round(seconds * 10) / 10 }],
  }))
