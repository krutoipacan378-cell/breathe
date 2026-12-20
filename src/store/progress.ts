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
}

export const progressStore = createStore<Progress>('progress', {
  sessions: [],
  favorites: [],
  last: null,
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
