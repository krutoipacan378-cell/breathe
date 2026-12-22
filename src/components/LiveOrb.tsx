import { useEffect, useMemo, useRef, useState } from 'react'
import { levelAt } from '../engine/easing'
import type { PhaseKind, PhaseSpec } from '../engine/types'
import { ringsOf, type Mood } from '../lib/light'
import { useReducedMotionSetting } from '../lib/motion'
import { Orb, orbScale } from './Orb'

interface Props {
  /** Фазы, по которым дышит свет. Они же задают толщину колец. */
  phases: PhaseSpec[]
  mood?: Mood
  /** Кольца по ритму практики; иначе ровный колодец. */
  rhythm?: boolean
  quiet?: number
  shade?: number
}

/** Орб без сессии: дышит в настоящем ритме практики, можно подышать вместе с ним до старта. */
export function LiveOrb({ phases, mood, rhythm = false, quiet, shade }: Props) {
  const scale = useRef<HTMLDivElement>(null)
  const [kind, setKind] = useState<PhaseKind>('inhale')
  const reduced = useReducedMotionSetting()
  const key = JSON.stringify(phases)
  // Ритм в конструкторе меняется на ходу: пересобираем только при настоящем изменении.
  const rings = useMemo(() => (rhythm ? ringsOf(phases) : undefined), [key, rhythm]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (reduced) {
      setKind('inhale')
      scale.current?.style.setProperty('transform', 'scale(.84)')
      return
    }
    let level = 0
    const steps = phases.filter((p) => p.seconds > 0).map((p) => {
      const from = level
      level = p.to ?? (p.kind === 'inhale' ? 1 : p.kind === 'exhale' ? 0 : level)
      return { kind: p.kind, seconds: p.seconds, from, to: level }
    })
    // Круг замкнут: первая фаза начинается там, где закончилась последняя.
    if (steps[0]) steps[0].from = level
    const total = steps.reduce((sum, s) => sum + s.seconds, 0)
    const begin = performance.now()
    let raf = requestAnimationFrame(function loop(now) {
      raf = requestAnimationFrame(loop)
      let t = (Math.max(0, now - begin) / 1000) % total
      const step = steps.find((s) => (t < s.seconds ? true : ((t -= s.seconds), false))) ?? steps[0]!
      setKind(step.kind)
      scale.current?.style.setProperty('transform', `scale(${orbScale(levelAt(step.from, step.to, t / step.seconds))})`)
    })
    return () => cancelAnimationFrame(raf)
  }, [reduced, key]) // eslint-disable-line react-hooks/exhaustive-deps

  return <Orb kind={kind} fade={1.4} scaleRef={scale} mood={mood} rings={rings} quiet={quiet} shade={shade} />
}
