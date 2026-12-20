import type { Nostril } from '../engine/types'

/** Две ноздри так, как их чувствует человек: левая слева. Через яркую идёт воздух. */
export function NostrilHint({ open }: { open: Nostril }) {
  return (
    <svg aria-hidden width="72" height="30" viewBox="0 0 72 30" className="mt-2 flex-none text-accent">
      {(['left', 'right'] as const).map((side) => {
        const left = side === 'left'
        const active = side === open
        return (
          <g key={side} transform={`translate(${left ? 22 : 50} 15) rotate(${left ? 24 : -24})`}>
            <ellipse
              rx="7" ry="11" stroke="currentColor" strokeWidth="1.5"
              fill="currentColor" style={{ fillOpacity: active ? 0.9 : 0, transition: 'fill-opacity .9s' }}
            />
            {!active && <path d="M-6 6 6-6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />}
          </g>
        )
      })}
    </svg>
  )
}
