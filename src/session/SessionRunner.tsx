import { AnimatePresence, motion } from 'framer-motion'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Dialog } from '../components/Dialog'
import { Icon } from '../components/Icon'
import { Orb, holdPulse, orbScale } from '../components/Orb'
import { SoundControls } from '../components/SoundControls'
import type { Practice } from '../data/types'
import type { Frame } from '../engine/SessionEngine'
import { buildTimeline } from '../engine/timeline'
import { hasSeries } from '../lib/practice'
import { audio } from '../audio/AudioEngine'
import { EASE, useReducedMotionSetting } from '../lib/motion'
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
        className="absolute inset-x-0 top-0 h-[2px] bg-edge"
      >
        <div ref={bar} className="h-full origin-left bg-line opacity-80" style={{ transform: 'scaleX(0)' }} />
      </div>

      <div
        className="session-chrome absolute inset-x-0 top-0 flex items-center justify-between px-3 pt-[calc(14px+env(safe-area-inset-top))] md:px-8"
        data-idle={idle}
        onClick={(e) => e.stopPropagation()}
      >
        <button type="button" className="icon-btn" aria-label="Завершить" onClick={stop}><Icon name="close" /></button>
        {multiRound && <span className="num text-secondary text-[15px]">Раунд {step.round} из {step.rounds}</span>}
        <button type="button" className="icon-btn" aria-label="Звук" onClick={() => setSoundOpen(true)}><Icon name="sound" /></button>
      </div>

      <div className="flex [@media(min-height:701px)]:-translate-y-[3svh] md:translate-y-0 flex-col items-center gap-[calc(var(--d)*0.13+36px)] flat:translate-y-0 flat:flex-row flat:gap-24">
        <motion.div
          className="relative"
          initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.08 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: reduced ? 0.15 : 1.1, ease: EASE.settle }}
        >
          <CycleRing ref={ring} steps={steps} step={step} />
          <Orb variant={practice.category === 'float' ? 'cloud' : 'sphere'} kind={step.kind} fade={fade} nostril={step.nostril} scaleRef={orb} />
          <button
            type="button" tabIndex={-1} aria-hidden className="absolute inset-0 rounded-full"
            onClick={(e) => { e.stopPropagation(); if (holding) release(); else toggle() }}
          />
        </motion.div>

        <div aria-hidden className="flex h-[204px] w-[min(92vw,420px)] flex-col items-center text-center">
          <div className="relative h-[52px] w-full flex-none md:h-[68px]">
            <AnimatePresence initial={false}>
              <motion.p
                key={label}
                className="absolute inset-x-0 font-display text-[44px] leading-none tracking-[-0.01em] md:text-[60px]"
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                transition={{ duration: Math.min(0.4, fade * 0.5) }}
              >
                {label}
              </motion.p>
            </AnimatePresence>
          </div>
          <Counter value={status === 'done' ? '' : counter} />
          <p className="num mt-3 min-h-6 flex-none text-secondary">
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
            <button type="button" className="btn btn-quiet min-w-40" onClick={toggle} disabled={status === 'done'}>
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

/** Каждая цифра в своей ячейке, поэтому число не дрожит. */
function Counter({ value }: { value: string }) {
  return (
    <p className="num mt-2 h-14 flex-none font-sans text-[56px] font-[250] leading-none tracking-[-0.02em] md:h-[72px] md:text-[72px]">
      {[...value].map((char, i) => (
        <span key={i} className={char === ':' ? 'digit-sep' : 'digit'}>{char}</span>
      ))}
    </p>
  )
}
