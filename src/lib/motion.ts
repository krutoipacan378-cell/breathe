import { useSyncExternalStore } from 'react'
import { settingsStore } from '../store/settings'

type Bezier = [number, number, number, number]
export const EASE: Record<'settle' | 'leave', Bezier> = {
  settle: [0.22, 0.8, 0.24, 1],
  leave: [0.4, 0, 0.7, 0.2],
}

const query = window.matchMedia('(prefers-reduced-motion: reduce)')
const subscribe = (listener: () => void) => {
  query.addEventListener('change', listener)
  return () => query.removeEventListener('change', listener)
}

/** Меньше движения: по настройке устройства или приложения. */
export function useReducedMotionSetting(): boolean {
  const system = useSyncExternalStore(subscribe, () => query.matches)
  return settingsStore.use().motion === 'reduced' || system
}
