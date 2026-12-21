import { useEffect, useId, useMemo, useRef } from 'react'
import type { Practice } from '../data/types'
import { easeBreath } from '../engine/easing'
import type { PhaseSpec } from '../engine/types'
import { useReducedMotionSetting } from '../lib/motion'

/** Окно времени одно для всех практик: по линиям видно, какая медленнее. */
const WINDOW = 24
const W = 96
const H = 32
const PAD = 3

interface Segment { start: number; seconds: number; from: number; to: number }

const x = (t: number) => PAD + (t / WINDOW) * (W - PAD * 2)
const y = (level: number) => H - PAD - level * (H - PAD * 2)

function segments(phases: PhaseSpec[]): Segment[] {
  const result: Segment[] = []
  let start = 0
  let level = 0
  while (phases.length > 0 && start < WINDOW) {
    for (const phase of phases) {
      const to = phase.to ?? (phase.kind === 'inhale' ? 1 : phase.kind === 'exhale' ? 0 : level)
      result.push({ start, seconds: phase.seconds, from: level, to })
      level = to
      start += phase.seconds
    }
  }
  return result
}

function path(parts: Segment[]): string {
  const f = (n: number) => n.toFixed(2)
  return parts.reduce((d, { start, seconds, from, to }) => {
    const x0 = x(start)
    const x1 = x(start + seconds)
    if (from === to) return `${d}H${f(x1)}`
    const w = x1 - x0
    return `${d}C${f(x0 + w * 0.3642)} ${f(y(from))} ${f(x0 + w * 0.6358)} ${f(y(to))} ${f(x1)} ${f(y(to))}`
  }, `M${PAD} ${y(0)}`)
}

export const glyphOf = (practice: Practice): PhaseSpec[] =>
  practice.glyph ?? practice.program[0]!.phases

interface Props {
  phases: PhaseSpec[]
  className?: string
  /** Показать светящуюся точку, которая идёт по линии в темпе практики. */
  dot?: boolean
  /** Пейзаж: линия идёт от края до края. */
  bleed?: boolean
}

/** Линия дыхания, нарисованная из фаз практики. */
export function BreathLine({ phases, className = '', dot = false, bleed = false }: Props) {
  const parts = useMemo(() => segments(phases), [phases])
  const reduced = useReducedMotionSetting()
  const fill = useId()
  const line = path(parts)
  return (
    <div aria-hidden className={`relative text-line ${className}`}>
      <svg
        viewBox={bleed ? `${PAD} 0 ${W - PAD * 2} ${H}` : `0 0 ${W} ${H}`} preserveAspectRatio="none"
        className={`h-full w-full ${bleed ? '' : 'breath-line'}`}
      >
        <linearGradient id={fill} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="currentColor" style={{ stopOpacity: 'var(--line-fill)' }} />
          <stop offset="1" stopColor="currentColor" stopOpacity={0} />
        </linearGradient>
        <path d={`${line}V${H}H${PAD}Z`} fill={`url(#${fill})`} />
        <g fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
          <path d={line} strokeWidth={7} strokeOpacity={0.1} vectorEffect="non-scaling-stroke" />
          <path d={line} strokeWidth={1.6} vectorEffect="non-scaling-stroke" />
        </g>
      </svg>
      {dot && !reduced && <Dot parts={parts} bleed={bleed} />}
    </div>
  )
}

function Dot({ parts, bleed = false }: { parts: Segment[]; bleed?: boolean }) {
  const ref = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    let raf = 0
    const begin = performance.now()
    const move = (now: number) => {
      raf = requestAnimationFrame(move)
      const t = ((now - begin) / 1000) % WINDOW
      const part = parts.find((p) => t < p.start + p.seconds)
      const box = ref.current?.parentElement
      if (!part || !ref.current || !box) return
      const level = part.from + (part.to - part.from) * easeBreath((t - part.start) / part.seconds)
      const px = (bleed ? (x(t) - PAD) / (W - PAD * 2) : x(t) / W) * box.clientWidth
      const py = (y(level) / H) * box.clientHeight
      ref.current.style.transform = `translate3d(${px}px, ${py}px, 0)`
      ref.current.style.opacity = String(Math.max(0, Math.min(1, t * 2, ((bleed ? WINDOW : WINDOW * 0.9) - t) * 0.8)))
    }
    raf = requestAnimationFrame(move)
    return () => cancelAnimationFrame(raf)
  }, [parts])
  return (
    <span ref={ref} className="absolute left-0 top-0 opacity-0">
      <span
        className="absolute -left-5 -top-5 size-10 rounded-full opacity-60"
        style={{ background: 'radial-gradient(closest-side, var(--line), transparent)' }}
      />
      <span className="absolute -left-[5px] -top-[5px] size-2.5 rounded-full bg-primary" />
    </span>
  )
}
