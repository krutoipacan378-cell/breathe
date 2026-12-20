import { useSyncExternalStore } from 'react'

export interface Store<T> {
  get: () => T
  set: (update: Partial<T> | ((state: T) => Partial<T>)) => void
  reset: () => void
  use: () => T
}

const PREFIX = 'breathe:'

/** Маленькое хранилище поверх localStorage. `revive` приводит сохранённое к текущей форме. */
export function createStore<T extends object>(
  key: string,
  initial: T,
  revive: (saved: Partial<T>) => T = (saved) => ({ ...initial, ...saved }),
): Store<T> {
  const storageKey = PREFIX + key
  const listeners = new Set<() => void>()

  const read = (): T => {
    try {
      const raw = localStorage.getItem(storageKey)
      const parsed: unknown = raw ? JSON.parse(raw) : null
      return parsed && typeof parsed === 'object' ? revive(parsed as Partial<T>) : initial
    } catch {
      return initial
    }
  }

  let state = read()
  const emit = () => listeners.forEach((listener) => listener())

  if (typeof window !== 'undefined') {
    window.addEventListener('storage', (event) => {
      if (event.key !== storageKey && event.key !== null) return
      state = read()
      emit()
    })
  }

  const subscribe = (listener: () => void) => {
    listeners.add(listener)
    return () => void listeners.delete(listener)
  }
  const get = () => state

  return {
    get,
    set(update) {
      state = { ...state, ...(typeof update === 'function' ? update(state) : update) }
      try {
        localStorage.setItem(storageKey, JSON.stringify(state))
      } catch (error) {
        // Память переполнена или запрещена: приложение работает до закрытия вкладки.
        console.warn('Breathe: не удалось сохранить данные', error)
      }
      emit()
    },
    reset() {
      state = initial
      try {
        localStorage.removeItem(storageKey)
      } catch {
        // Нечего удалять, если хранилище недоступно.
      }
      emit()
    },
    use: () => useSyncExternalStore(subscribe, get, get),
  }
}
