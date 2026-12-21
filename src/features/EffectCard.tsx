import { useId, useMemo } from 'react'
import { assessRhythm, breathsPerMinute, COMFORT_LABEL, type Rhythm } from '../lib/effect'

const COMFORT_COLOR = { easy: 'var(--line-relax)', practice: 'var(--line-focus)', hard: 'var(--line-energy)' }

/** Как подействует ритм: шкала «расслабляет — бодрит» и насколько это будет приятно. */
export function EffectCard({ rhythm }: { rhythm: Rhythm }) {
  const effect = useMemo(() => assessRhythm(rhythm), [rhythm])
  const position = (effect.arousal + 100) / 2
  // Карточка бывает на странице дважды (телефон и широкий экран): у градиента свой id.
  const spectrum = useId()

  return (
    <section aria-labelledby="effect-title" className="glass relative isolate overflow-hidden rounded-panel p-5 md:p-6">
      <span aria-hidden className="effect-aura" style={{ '--at': `${position}%` } as React.CSSProperties} />
      <h2 id="effect-title" className="small text-secondary">Как подействует</h2>
      <p aria-live="polite" className="mt-2 font-display text-[34px] leading-[1.05] md:text-[40px]">{effect.title}</p>
      <p className="mt-1 text-[15px] text-secondary">{effect.summary}</p>

      {/* Дуга-спектр от сна до бодрости, по ней скользит светящаяся метка. */}
      <div className="mx-auto mt-5 max-w-[340px]" aria-hidden>
        <svg viewBox="0 0 220 120" className="w-full overflow-visible">
          <defs>
            <linearGradient id={spectrum} x1="0" x2="1">
              <stop offset="0" style={{ stopColor: 'var(--line-sleep)' }} />
              <stop offset=".4" style={{ stopColor: 'var(--line-relax)' }} />
              <stop offset=".7" style={{ stopColor: 'var(--line-focus)' }} />
              <stop offset="1" style={{ stopColor: 'var(--line-energy)' }} />
            </linearGradient>
          </defs>
          <path d="M20 110 A90 90 0 0 1 200 110" fill="none" stroke={`url(#${spectrum})`} strokeWidth="16" strokeLinecap="round" opacity=".16" />
          <path d="M20 110 A90 90 0 0 1 200 110" fill="none" stroke={`url(#${spectrum})`} strokeWidth="3" strokeLinecap="round" />
          {Array.from({ length: 11 }, (_, i) => (
            <line key={i} x1="110" y1="30" x2="110" y2={i % 5 ? 35 : 38} stroke="var(--text-muted)" strokeOpacity=".5" strokeWidth="1"
              transform={`rotate(${i * 18 - 90} 110 110)`} />
          ))}
          <g className="effect-marker" style={{ transform: `rotate(${position * 1.8 - 90}deg)` }}>
            <circle cx="110" cy="20" r="14" fill="var(--text-primary)" opacity=".14" />
            <circle cx="110" cy="20" r="7" fill="var(--text-primary)" />
          </g>
        </svg>
        <div className="small -mt-3 flex justify-between px-1 text-muted">
          <span>Расслабляет</span><span>Бодрит</span>
        </div>
      </div>

      <p className="mt-5 flex items-center gap-2.5 text-[15px]">
        <i aria-hidden className="size-2.5 rounded-full" style={{ background: COMFORT_COLOR[effect.comfortLevel] }} />
        <span>{COMFORT_LABEL[effect.comfortLevel]}</span>
        <span className="num text-muted">· {breathsPerMinute(effect.rate)}</span>
      </p>

      <ul className="mt-4 grid gap-2 text-[15px] text-secondary">
        {effect.reasons.map((reason) => (
          <li key={reason.text} className="flex gap-2.5">
            <span aria-hidden className="mt-[9px] size-1.5 flex-none rounded-full" style={{ background: reason.good ? 'var(--line-relax)' : 'var(--line-energy)' }} />
            <span><span className="sr-only">{reason.good ? '' : 'Внимание: '}</span>{reason.text}</span>
          </li>
        ))}
      </ul>
      {effect.tip && <p className="mt-4 border-t border-[var(--glass-border)] pt-4 text-[15px]">{effect.tip}</p>}
    </section>
  )
}
