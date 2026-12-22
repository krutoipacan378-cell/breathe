import { AnimatePresence, motion } from 'framer-motion'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { glyphOf } from '../components/BreathLine'
import { Dialog } from '../components/Dialog'
import { Icon } from '../components/Icon'
import { Orb, holdPulse, orbScale } from '../components/Orb'
import { SoundControls } from '../components/SoundControls'
import type { Practice } from '../data/types'
import type { Frame } from '../engine/SessionEngine'
import { buildTimeline } from '../engine/timeline'
import { hasSeries } from '../lib/practice'
import { audio } from '../audio/AudioEngine'
import { ringsOf } from '../lib/light'
import { useReducedMotionSetting } from '../lib/motion'
import { CycleRing, type RingHandle } from './CycleRing'
import { NostrilHint } from './NostrilHint'
import { useIdle } from './useIdle'
import { useSession, type SessionResult } from './useSession'
import { useWakeLock } from './useWakeLock'

interface Props {
  practice: Practice
  amount: number
  onFinish: (result: SessionResult) => void
}

const REDUCED_SCALE = 0.84

export function SessionRunner({ practice, amount, onFinish }: Props) {
  const reduced = useReducedMotionSetting()
  const { steps, nominalSeconds: total } = useMemo(() => buildTimeline(practice, amount), [practice, amount])
  const rings = useMemo(() => ringsOf(glyphOf(practice)), [practice])
  const orb = useRef<HTMLDivElement>(null)
  const ring = useRef<RingHandle>(null)
  const bar = useRef<HTMLDivElement>(null)
  const holdButton = useRef<HTMLButtonElement>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const sleepy = practice.category === 'sleep' || practice.category === 'float'
  const dimmed = useRef(1)
  const dusk = useRef<HTMLDivElement>(null)
  const [soundOpen, setSoundOpen] = useState(false)

  const paint = useCallback((frame: Frame) => {
    const { step, level, stepElapsed } = frame
    const pulse = frame.countdown > 0 ? 1 : holdPulse(step.kind, stepElapsed, step.seconds, step.open)
    if (orb.current) {
      orb.current.style.transform = `scale(${reduced ? REDUCED_SCALE : orbScale(level) * pulse})`
      orb.current.style.opacity = reduced ? String(0.5 + 0.5 * level) : '1'
    }
    ring.current?.set(frame.ringProgress)
    if (bar.current) bar.current.style.transform = `scaleX(${frame.sessionProgress})`
    if (sleepy) {
      // Последняя треть вечерней практики: звук и свет медленно гаснут.
      const t = Math.min(1, Math.max(0, (frame.sessionProgress - 0.66) / 0.34))
      const value = 1 - 0.75 * t * t * (3 - 2 * t)
      if (Math.abs(value - dimmed.current) > 0.01) {
        dimmed.current = value
        audio.setDim(value)
        dusk.current?.style.setProperty('opacity', String((1 - value) * 0.75))
      }
    }
  }, [reduced, sleepy])

  const { view, toggle, release, stop } = useSession(practice, amount, paint, onFinish)
  const { status, step, counter } = view
  const paused = status === 'paused'
  const holding = status === 'running' && step.open
  const countdown = status === 'countdown'
  const idle = useIdle(3500, !paused && !countdown && !soundOpen)
  useWakeLock(!paused)

  // Фон подстраивается под категорию, пока идёт сессия.
  useEffect(() => {
    const root = document.documentElement
    root.dataset.mood = practice.category
    return () => void delete root.dataset.mood
  }, [practice.category])

  // Кнопка снизу меняется вместе с фазой; фокус клавиатуры переходит на новую.
  useEffect(() => {
    if (holding) holdButton.current?.focus({ preventScroll: true })
    else if (document.activeElement === document.body) heading.current?.focus({ preventScroll: true })
  }, [holding])

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.defaultPrevented || document.querySelector('dialog[open]')) return
      if (event.key === 'Escape') {
        event.preventDefault()
        stop()
      } else if (event.code === 'Space' && !event.repeat) {
        // Кнопка в фокусе сама обработает пробел.
        if ((event.target as HTMLElement).closest('button, a, input, select, textarea')) return
        event.preventDefault()
        if (holding) release()
        else toggle()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [holding, release, stop, toggle])

  const label = paused ? 'Пауза' : countdown ? 'Приготовься' : status === 'done' ? 'Готово' : step.label
  const guidance = practice.guidance
  const cue = countdown
    ? 'Устройся поудобнее'
    : paused || status === 'done'
      ? undefined
      : step.cue ?? (guidance && guidance[Math.floor((step.round - 1) / 2) % guidance.length])
  const multiRound = hasSeries(practice)
  const fade = Math.min(0.9, step.seconds * 0.45)

  // Скринридеру сообщаем смену фазы, но не частые вдохи внутри серии.
  const announcement = !countdown && !paused && step.count && step.seconds < 3
    ? `${step.rapid ? step.label : 'Глубокие вдохи'}: ${step.count.total}`
    : [label, cue].filter(Boolean).join('. ')

  return (
    <section
      className="session relative flex h-dvh flex-col items-center justify-center overflow-hidden select-none"
      data-category={practice.category}
      onClick={holding ? release : undefined}
    >
      <div ref={dusk} aria-hidden className="pointer-events-none absolute inset-0 z-10 bg-black" style={{ opacity: 0 }} />
      <h1 ref={heading} tabIndex={-1} className="sr-only">{practice.title}</h1>
      <p role="status" className="sr-only">{announcement}</p>

      <div
        role="progressbar" aria-label="Прогресс практики" aria-valuenow={Math.round((step.nominalStart / total) * 100)}
        className="absolute inset-x-0 top-0 h-[3px]"
      >
        <div ref={bar} className="h-full origin-left bg-[var(--text-primary)] opacity-80" style={{ transform: 'scaleX(0)' }} />
      </div>

      <div
        className="session-chrome absolute inset-x-0 top-0 flex items-center justify-between px-3 pt-[calc(14px+env(safe-area-inset-top))] md:px-8"
        data-idle={idle}
        onClick={(e) => e.stopPropagation()}
      >
        <button type="button" className="icon-btn bar" aria-label="Завершить" onClick={stop}><Icon name="close" /></button>
        {multiRound && <span className="num bar rounded-full px-4 py-1.5 text-[15px]">Раунд {step.round} из {step.rounds}</span>}
        <button type="button" className="icon-btn bar" aria-label="Звук" onClick={() => setSoundOpen(true)}><Icon name="sound" /></button>
      </div>

      <div className="flex flex-col items-center gap-[calc(var(--d)*0.3+3svh)] pb-[10svh] flat:flex-row flat:gap-24 flat:pb-0">
        <div className="relative">
          <CycleRing ref={ring} steps={steps} step={step} />
          <Orb mood={practice.category} rings={rings} quiet={sleepy ? 0.3 : 0} shade={0.95} kind={step.kind} fade={fade} nostril={step.nostril} scaleRef={orb} />
          <p aria-hidden className="core-count" data-long={counter.length > 2}>{status === 'done' ? '' : counter}</p>
          <button
            type="button" tabIndex={-1} aria-hidden className="absolute inset-0 rounded-full"
            onClick={(e) => { e.stopPropagation(); if (holding) release(); else toggle() }}
          />
        </div>

        <div aria-hidden className="flex w-[min(92vw,680px)] flex-col items-center text-center flat:w-[44vw]">
          <div className="relative h-[72px] w-full flex-none md:h-[124px] flat:h-[64px]">
            <AnimatePresence initial={false}>
              <motion.p
                key={label}
                className="phase-name absolute inset-x-0"
                // Старое слово уходит быстрее, чем приходит новое: они не читаются друг сквозь друга.
                initial={{ opacity: 0 }}
                animate={{ opacity: 1, transition: { duration: Math.min(0.4, fade * 0.5), delay: Math.min(0.14, fade * 0.2) } }}
                exit={{ opacity: 0, transition: { duration: Math.min(0.16, fade * 0.2) } }}
              >
                {label}
              </motion.p>
            </AnimatePresence>
          </div>
          <p className="num min-h-14 flex-none text-[17px] md:text-[19px]">
            {!countdown && !paused && step.count ? `из ${step.count.total}` : cue}
          </p>
          {step.nostril && !countdown && !paused && <NostrilHint open={step.nostril} />}
        </div>
      </div>

      <div className="absolute inset-x-0 bottom-0 flex justify-center pb-[calc(28px+env(safe-area-inset-bottom))] flat:left-auto flat:w-[56%] flat:pb-4">
        {holding ? (
          <button ref={holdButton} type="button" className="btn btn-primary min-h-16 px-12 text-[17px]" onClick={(e) => { e.stopPropagation(); release() }}>
            Вдохнуть
          </button>
        ) : (
          <div className="session-chrome" data-idle={idle}>
            <button type="button" className="btn btn-quiet bar min-w-40" onClick={toggle} disabled={status === 'done'}>
              {paused ? 'Продолжить' : 'Пауза'}
            </button>
          </div>
        )}
      </div>

      <Dialog open={soundOpen} onClose={() => setSoundOpen(false)} title="Звук">
        <SoundControls />
        <button type="button" className="btn btn-primary mt-6 w-full" onClick={() => setSoundOpen(false)}>Закрыть</button>
      </Dialog>
    </section>
  )
}
