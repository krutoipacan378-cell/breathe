import type { PhaseKind } from '../engine/types'
import { settingsStore } from '../store/settings'

const PATTERN: Record<PhaseKind, number[]> = {
  inhale: [35],
  holdFull: [12, 70, 12],
  exhale: [22],
  holdEmpty: [12, 70, 12],
}

export function vibrate(pattern: number | number[]) {
  if (settingsStore.get().haptics && 'vibrate' in navigator) navigator.vibrate(pattern)
}

export const vibratePhase = (kind: PhaseKind) => vibrate(PATTERN[kind])
