import { useImperativeHandle, useMemo, useRef, type Ref } from 'react'
import type { Step } from '../engine/types'

const SIZE = 200
const R = 97
const GAP = 3 // градусы между дугами фаз
const LENGTH = 2 * Math.PI * R

const polar = (deg: number) => {
  const a = ((deg - 90) * Math.PI) / 180
  return `${(SIZE / 2 + R * Math.cos(a)).toFixed(2)} ${(SIZE / 2 + R * Math.sin(a)).toFixed(2)}`
}

export interface RingHandle { set: (progress: number) => void }

/** Кольцо цикла: дуги пропорциональны фазам, поэтому видно, что выдох длиннее. */
export function CycleRing({ steps, step, ref }: { steps: Step[]; step: Step; ref: Ref<RingHandle> }) {
  const progress = useRef<SVGCircleElement>(null)
  const bead = useRef<SVGGElement>(null)

  useImperativeHandle(ref, () => ({
    set(value) {
      progress.current?.style.setProperty('stroke-dashoffset', String(LENGTH * (1 - value)))
      bead.current?.style.setProperty('transform', `rotate(${value * 360}deg)`)
    },
  }), [])

  const arcs = useMemo(() => {
    if (step.count || step.open) return null
    // Соседние шаги того же круга: сумма смещений меньше длины кольца.
    let first = step.index
    while (steps[first]!.ringOffset > 0) first--
    const group: Step[] = []
    for (let i = first; i < steps.length; i++) {
      const s = steps[i]!
      if (i > first && s.ringOffset === 0) break
      group.push(s)
    }
    if (group.some((s) => s.open) || group.length < 2) return null
    return group.map((s) => {
      const from = (s.ringOffset / s.ringLength) * 360 + GAP / 2
      const to = ((s.ringOffset + s.seconds) / s.ringLength) * 360 - GAP / 2
      return `M${polar(from)}A${R} ${R} 0 ${to - from > 180 ? 1 : 0} 1 ${polar(to)}`
    }).join('')
  }, [steps, step])

  return (
    <svg aria-hidden viewBox={`0 0 ${SIZE} ${SIZE}`} className="absolute inset-[-13%] h-[126%] w-[126%] overflow-visible">
      <g fill="none" stroke="var(--control-border)" strokeOpacity={0.45} strokeWidth={0.9}>
        {arcs ? <path d={arcs} strokeLinecap="round" /> : <circle cx={SIZE / 2} cy={SIZE / 2} r={R} />}
      </g>
      <circle
        ref={progress} cx={SIZE / 2} cy={SIZE / 2} r={R} fill="none" stroke="var(--accent)" strokeWidth={1.3}
        strokeDasharray={LENGTH} strokeDashoffset={LENGTH} transform={`rotate(-90 ${SIZE / 2} ${SIZE / 2})`}
      />
      <g ref={bead} style={{ transformOrigin: '50% 50%', transformBox: 'view-box' }}>
        <circle cx={SIZE / 2} cy={SIZE / 2 - R} r={2.4} fill="var(--text-primary)" />
      </g>
    </svg>
  )
}
