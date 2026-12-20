import { levelAt } from './easing'
import type { Step, Timeline } from './types'

export type SessionStatus = 'idle' | 'countdown' | 'running' | 'paused' | 'done'

export interface Frame {
  status: SessionStatus
  step: Step
  /** Секунды от начала текущего шага. */
  stepElapsed: number
  stepProgress: number
  /** Наполненность лёгких 0..1 с учётом сглаживания. */
  level: number
  ringProgress: number
  sessionProgress: number
  /** Секунд до старта, пока идёт обратный отсчёт. */
  countdown: number
  /** Чистое время практики без пауз и обратного отсчёта. */
  elapsed: number
}

export interface EngineEvents {
  onStep?: (step: Step) => void
  onStatus?: (status: SessionStatus) => void
}

export const COUNTDOWN_SECONDS = 3
/** За сколько секунд кольцо делает круг на задержке без таймера. */
const OPEN_RING_SECONDS = 60

/**
 * Считает положение в практике от монотонных часов.
 * Начало каждого шага = начало прошлого + его точная длина, поэтому ошибка
 * кадров не накапливается, а пропущенные кадры ничего не сдвигают.
 */
export class SessionEngine {
  status: SessionStatus = 'idle'
  readonly retentions: number[] = []

  private index = 0
  private stepStart = 0
  private accumulated = -COUNTDOWN_SECONDS
  private anchor = 0
  private resumeStatus: 'countdown' | 'running' = 'countdown'

  constructor(
    readonly timeline: Timeline,
    private readonly events: EngineEvents = {},
    private readonly now: () => number = () => performance.now() / 1000,
  ) {}

  get step(): Step {
    return this.timeline.steps[this.index]!
  }

  private get ticking() {
    return this.status === 'countdown' || this.status === 'running'
  }

  /** Активное время: отрицательное во время обратного отсчёта. */
  get time(): number {
    return this.ticking ? this.accumulated + this.now() - this.anchor : this.accumulated
  }

  /** Через сколько секунд начнётся шаг. Infinity, если впереди задержка без таймера. */
  untilStep(index: number): number {
    let at = this.stepStart
    for (let i = this.index; i < index; i++) {
      const step = this.timeline.steps[i]
      if (!step || step.open) return Infinity
      at += step.seconds
    }
    return at - this.time
  }

  start() {
    if (this.status !== 'idle') return
    this.anchor = this.now()
    this.setStatus('countdown')
  }

  pause() {
    if (this.status !== 'countdown' && this.status !== 'running') return
    this.tick()
    if (!this.ticking) return
    this.resumeStatus = this.status
    this.accumulated = this.time
    this.setStatus('paused')
  }

  resume() {
    if (this.status !== 'paused') return
    this.anchor = this.now()
    this.setStatus(this.resumeStatus)
  }

  /** Закончить задержку без таймера. */
  release() {
    if (this.status !== 'running' || !this.step.open) return
    const time = this.time
    this.recordHold(time)
    this.enter(this.index + 1, time)
  }

  /** Закончить практику раньше. Начатая задержка не теряется. */
  stop(): Frame {
    const frame = this.tick()
    if (this.step.open && this.status !== 'done') this.recordHold(this.time)
    return frame
  }

  private recordHold(time: number) {
    this.retentions.push(Math.round((time - this.stepStart) * 10) / 10)
  }

  tick(): Frame {
    if (this.status === 'countdown' && this.time >= 0) {
      this.setStatus('running')
      this.events.onStep?.(this.step)
    }
    while (
      this.status === 'running' &&
      !this.step.open &&
      this.time >= this.stepStart + this.step.seconds
    ) {
      this.enter(this.index + 1, this.stepStart + this.step.seconds)
    }
    return this.frame()
  }

  private enter(index: number, at: number) {
    if (index >= this.timeline.steps.length) {
      this.accumulated = at
      this.setStatus('done')
      return
    }
    this.index = index
    this.stepStart = at
    this.events.onStep?.(this.step)
  }

  private setStatus(status: SessionStatus) {
    this.status = status
    this.events.onStatus?.(status)
  }

  private frame(): Frame {
    const { step, status, time } = this
    const done = status === 'done'
    const elapsed = Math.max(0, time)
    const stepElapsed = done ? step.seconds : Math.max(0, time - this.stepStart)
    const stepProgress = Math.min(1, stepElapsed / step.seconds)
    return {
      status,
      step,
      stepElapsed,
      stepProgress,
      level: levelAt(step.from, step.to, stepProgress),
      ringProgress: step.open
        ? (stepElapsed % OPEN_RING_SECONDS) / OPEN_RING_SECONDS
        : Math.min(1, (step.ringOffset + stepElapsed) / step.ringLength),
      sessionProgress: done
        ? 1
        : (step.nominalStart + stepProgress * step.seconds) / this.timeline.nominalSeconds,
      countdown: Math.max(0, -time),
      elapsed,
    }
  }
}
