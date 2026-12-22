import type { PhaseKind } from '../engine/types'
import { RINGS, type Mood } from '../lib/light'

/**
 * Свет в приложении один. Экран не рисует его сам, а говорит, где ему быть:
 * при переходе между экранами колодец перелетает на новое место, а не появляется заново.
 */
export interface LightSpot {
  /** Место на экране, в пикселях. Читается каждый кадр: якорь может прокручиваться. */
  place: (width: number, height: number) => { x: number; y: number; r: number } | null
  /** Насколько раскрыто ядро и как ярко светит. */
  breath: () => { scale: number; light: number }
  kind: PhaseKind
  /** Длительность смены цвета, секунды. */
  fade: number
  mood: Mood
  rings: number[]
  /** Сдвиг света к открытой ноздре: -1, 0 или 1. */
  lean: number
  /** 0 — кольца в полную силу, 1 — почти погашены, чтобы читать текст. */
  quiet: number
  /** Насколько темнеет низ экрана под текстом. */
  shade: number
  /** 0 — чёткие кромки, 1 — вата. */
  soft: number
}

/** Экран без орба: свет стоит за верхним краем и не мешает читать. */
export const AMBIENT: LightSpot = {
  place: (w, h) => ({ x: w * 0.5, y: -h * 0.27, r: Math.max(w * 0.2, h * 0.18) }),
  breath: () => ({ scale: 0.86, light: 1 }),
  kind: 'inhale', fade: 1.2, mood: 'dusk', rings: RINGS, lean: 0, quiet: 0.7, shade: 0, soft: 0,
}

const spots: LightSpot[] = []
export const currentSpot = () => spots.at(-1)

export function placeLight(spot: LightSpot): () => void {
  spots.push(spot)
  return () => void spots.splice(spots.indexOf(spot), 1)
}

/** Где свет сейчас: туда же тянется пыль. */
export const lightAt = { x: 0.5, y: 0.4, r: 0.12 }
