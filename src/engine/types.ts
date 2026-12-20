export type PhaseKind = 'inhale' | 'holdFull' | 'exhale' | 'holdEmpty'
export type Nostril = 'left' | 'right'

/** Одна фаза дыхания в конфиге практики. */
export interface PhaseSpec {
  kind: PhaseKind
  /** Длительность в секундах. Для open: true это ожидаемое время (только для полосы прогресса). */
  seconds: number
  /** Наполненность лёгких в конце фазы, 0..1. По умолчанию вдох → 1, выдох → 0, задержка не меняет. */
  to?: number
  /** Своя подпись вместо «Вдох» / «Задержка» / «Выдох». */
  label?: string
  /** Короткая подсказка под названием фазы. */
  cue?: string
  /** Через какую ноздрю дышим; вторая закрыта. */
  nostril?: Nostril
  /** Без таймера: фаза длится, пока человек сам её не закончит. */
  open?: boolean
}

/** Группа фаз, которая повторяется подряд. */
export interface Block {
  phases: PhaseSpec[]
  /** 'amount' = число дыханий, выбранное на экране практики. */
  repeat?: number | 'amount'
  /** Вместо секунд показывать номер дыхания, а кольцо вести по всей серии. */
  counted?: boolean
  /** Очень быстрые фазы: подпись не мигает, звучит короткий «выдох», орб движется мало. */
  rapid?: boolean
  /** Подпись на всю серию (для rapid). */
  label?: string
}

export interface Step {
  index: number
  kind: PhaseKind
  seconds: number
  from: number
  to: number
  label: string
  cue?: string
  nostril?: Nostril
  open: boolean
  rapid: boolean
  /** Номер дыхания внутри серии и всего дыханий, если серия считается. */
  count?: { current: number; total: number }
  round: number
  rounds: number
  /** Начало и длина участка, по которому идёт кольцо, относительно начала шага. */
  ringOffset: number
  ringLength: number
  /** Сумма номинальных длительностей до этого шага. */
  nominalStart: number
  /** Первый шаг нового блока: здесь можно дать более заметный сигнал. */
  blockStart: boolean
}

export interface Timeline {
  steps: Step[]
  nominalSeconds: number
  rounds: number
}
