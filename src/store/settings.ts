import { createStore } from './createStore'

export type Theme = 'night' | 'dawn'
export type SoundId = 'tone' | 'brown' | 'ocean' | 'drone'
export interface SoundSetting {
  on: boolean
  volume: number
}

export interface Settings {
  theme: Theme
  haptics: boolean
  /** 'system' следует настройке устройства. */
  motion: 'system' | 'reduced'
  sounds: Record<SoundId, SoundSetting>
  safetyAccepted: boolean
}

export const SOUND_LABELS: Record<SoundId, string> = {
  tone: 'Тон дыхания',
  ocean: 'Океан',
  brown: 'Коричневый шум',
  drone: 'Низкий дрон',
}

const initial: Settings = {
  theme: 'night',
  haptics: true,
  motion: 'system',
  sounds: {
    tone: { on: true, volume: 0.6 },
    ocean: { on: true, volume: 0.35 },
    brown: { on: false, volume: 0.4 },
    drone: { on: false, volume: 0.4 },
  },
  safetyAccepted: false,
}

export const settingsStore = createStore<Settings>('settings', initial, (saved) => ({
  ...initial,
  ...saved,
  sounds: { ...initial.sounds, ...saved.sounds },
}))

export const setSound = (id: SoundId, patch: Partial<SoundSetting>) =>
  settingsStore.set((s) => ({ sounds: { ...s.sounds, [id]: { ...s.sounds[id], ...patch } } }))
