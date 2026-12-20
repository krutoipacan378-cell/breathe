import { memo, type Ref } from 'react'
import type { Nostril, PhaseKind } from '../engine/types'

const KINDS: PhaseKind[] = ['inhale', 'holdFull', 'exhale', 'holdEmpty']
const LEAN = { left: { shift: '-18%', core: '34%' }, right: { shift: '18%', core: '66%' } }

export const orbScale = (level: number) => 0.56 + 0.44 * level

/** Мягкая волна на задержке: целое число волн, чтобы не было рывка на стыке. */
export function holdPulse(kind: PhaseKind, elapsed: number, seconds: number, open: boolean): number {
  if (kind !== 'holdFull' && kind !== 'holdEmpty') return 1
  const period = open ? 5 : seconds / Math.max(1, Math.round(seconds / 4))
  const amplitude = kind === 'holdFull' ? 0.018 : 0.03
  return 1 + amplitude * (0.5 - 0.5 * Math.cos((2 * Math.PI * elapsed) / period))
}

interface Props {
  kind: PhaseKind
  /** Длительность смены цвета, секунды. */
  fade?: number
  nostril?: Nostril
  /** Контейнер, размер которого меняет движок сессии. */
  scaleRef?: Ref<HTMLDivElement>
}

export const Orb = memo(function Orb({ kind, fade = 0.9, nostril, scaleRef }: Props) {
  const lean = nostril ? LEAN[nostril] : { shift: '0%', core: '50%' }
  return (
    <div aria-hidden className="orb" style={{ '--fade': `${fade}s` } as React.CSSProperties}>
      <div ref={scaleRef} className="orb-scale" style={{ transform: `scale(${orbScale(0)})` }}>
        {KINDS.map((k) => (
          <div key={k} data-phase={k} data-on={k === kind} className="orb-layer">
            <div className="orb-halo" />
            <div className="orb-body" style={{ '--cx': lean.core } as React.CSSProperties}>
              <div className="orb-lean" style={{ transform: `translateX(${lean.shift})` }}>
                <div className="orb-light" />
              </div>
            </div>
            <div className="orb-rim" />
          </div>
        ))}
      </div>
    </div>
  )
})
