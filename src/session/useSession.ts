import { useCallback, useEffect, useRef, useState } from 'react'
import { audio } from '../audio/AudioEngine'
import type { Practice } from '../data/types'
import { SessionEngine, type Frame, type SessionStatus } from '../engine/SessionEngine'
import { buildTimeline } from '../engine/timeline'
import type { Step } from '../engine/types'
import { breathSignal } from '../lib/breathSignal'
import { clock } from '../lib/format'
import { hasSeries } from '../lib/practice'
import { vibrate, vibratePhase } from '../lib/haptics'

/** На сколько секунд вперёд ставить звук. В фоне таймеры реже, поэтому запас больше. */
const LOOKAHEAD = 0.25
const LOOKAHEAD_HIDDEN = 2.5

export interface SessionView {
  status: SessionStatus
  step: Step
  /** Крупное число под названием фазы. */
  counter: string
}

export interface SessionResult {
  seconds: number
  completed: boolean
  retentions: number[]
}

function counterOf({ status, step, countdown, stepElapsed }: Frame): string {
  if (countdown > 0) return String(Math.ceil(countdown))
  if (status === 'done') return ''
  if (step.open) return clock(stepElapsed)
  if (step.count) return String(step.count.current)
  // У 5,5 с счёт идёт 5, 4, 3, 2, 1: лишние полсекунды достаются последней единице.
  return String(Math.max(1, Math.ceil(step.seconds - stepElapsed - (step.seconds % 1))))
}

/**
 * Связывает движок с экраном, звуком и вибрацией.
 * `paint` вызывается каждый кадр и меняет стили напрямую, без рендера React.
 */
export function useSession(
  practice: Practice,
  amount: number,
  paint: (frame: Frame) => void,
  onFinish: (result: SessionResult) => void,
) {
  const callbacks = useRef({ paint, onFinish })
  callbacks.current = { paint, onFinish }

  const scheduled = useRef(-1)
  const finished = useRef(false)

  const finish = useCallback(() => {
    if (finished.current) return
    finished.current = true
    const { elapsed, status } = engineRef.current.stop()
    audio.close()
    callbacks.current.onFinish({
      seconds: Math.round(elapsed),
      completed: status === 'done',
      retentions: engineRef.current.retentions,
    })
  }, [])

  const [engine] = useState(() => {
    const series = hasSeries(practice)
    return new SessionEngine(buildTimeline(practice, amount), {
      onStep: (step) => {
        if (series && step.blockStart && step.index > 0) audio.chime(step.kind === 'inhale' ? 0 : -5)
        // В быстрой серии отмечаем только вдохи, иначе телефон жужжит без остановки.
        if (!step.rapid && (!step.count || step.seconds >= 3 || step.kind === 'inhale')) vibratePhase(step.kind)
      },
      onStatus: (status) => {
        if (status !== 'done') return
        audio.chime(0)
        vibrate([40, 120, 40, 120, 80])
        // Даём выдоху дозвучать, прежде чем сменить экран.
        setTimeout(finish, 1400)
      },
    })
  })
  const engineRef = useRef(engine)

  const [view, setView] = useState<SessionView>(() => ({
    status: 'countdown', step: engine.step, counter: '3',
  }))

  const scheduleAudio = useCallback(() => {
    if (engine.status !== 'countdown' && engine.status !== 'running') return
    const horizon = document.hidden ? LOOKAHEAD_HIDDEN : LOOKAHEAD
    const { steps } = engine.timeline
    for (let i = Math.max(scheduled.current + 1, engine.step.index); i < steps.length; i++) {
      const wait = engine.untilStep(i)
      if (wait > horizon) break
      audio.scheduleStep(steps[i]!, Math.max(0, wait), wait < -0.1 ? -wait : 0)
      scheduled.current = i
    }
  }, [engine])

  const update = useCallback(() => {
    const frame = engine.tick()
    scheduleAudio()
    breathSignal.level = frame.level
    callbacks.current.paint(frame)
    const counter = counterOf(frame)
    setView((v) =>
      v.status === frame.status && v.step === frame.step && v.counter === counter
        ? v
        : { status: frame.status, step: frame.step, counter },
    )
  }, [engine, scheduleAudio])

  useEffect(() => {
    audio.unlock()
    audio.open()
    audio.setDim(1)
    // Если страницу открыли сразу на сессии, звук разрешит первое касание.
    const unlock = () => audio.unlock()
    window.addEventListener('pointerdown', unlock)
    window.addEventListener('keydown', unlock)
    breathSignal.active = true
    engine.start()
    let raf = requestAnimationFrame(function loop() {
      update()
      raf = requestAnimationFrame(loop)
    })
    // requestAnimationFrame молчит в свёрнутой вкладке, а звук должен идти дальше.
    const background = setInterval(() => document.hidden && update(), 250)
    return () => {
      cancelAnimationFrame(raf)
      clearInterval(background)
      window.removeEventListener('pointerdown', unlock)
      window.removeEventListener('keydown', unlock)
      breathSignal.active = false
      breathSignal.level = 0
      audio.close()
    }
  }, [engine, update])

  const toggle = useCallback(() => {
    audio.unlock()
    if (engine.status === 'paused') {
      scheduled.current = engine.tick().countdown > 0 ? -1 : engine.step.index - 1
      engine.resume()
    } else {
      engine.pause()
      audio.silenceTone()
    }
    update()
  }, [engine, update])

  const release = useCallback(() => {
    engine.release()
    update()
  }, [engine, update])

  return { view, toggle, release, stop: finish }
}
