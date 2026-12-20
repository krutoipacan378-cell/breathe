import type { Block, PhaseSpec } from '../engine/types'

export type CategoryId = 'relax' | 'sleep' | 'focus' | 'float' | 'energy' | 'custom'

export interface Category {
  id: CategoryId
  title: string
}

export type Plan =
  /** Длительность в минутах: программа повторяется, пока не наберётся время. */
  | { type: 'minutes'; options: number[]; initial: number }
  /** Число дыханий в серии при фиксированном числе раундов. */
  | { type: 'breaths'; options: number[]; initial: number; rounds: number }
  /** Фиксированное число циклов (свои практики). */
  | { type: 'cycles'; options: number[]; initial: number }

export interface Practice {
  id: string
  category: CategoryId
  title: string
  /** Короткое «зачем» на карточке. */
  why: string
  /** Ритм словами: «4 вдох, 7 задержка, 8 выдох». */
  rhythm: string
  difficulty: 1 | 2 | 3
  how: string[]
  feel: string
  note?: string
  plan: Plan
  program: Block[]
  /** Упрощённый рисунок для карточки, если программа из раундов не помещается в 24 секунды. */
  glyph?: PhaseSpec[]
  /** Во сколько раз дыхание замедлится к концу практики: 1.8 = почти вдвое. */
  slowdown?: number
  /** Мягкие подсказки, которые сменяются каждые несколько циклов. */
  guidance?: string[]
}
