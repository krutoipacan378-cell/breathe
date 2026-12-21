import { useMemo } from 'react'
import { assessRhythm, breathsPerMinute, COMFORT_LABEL, type Rhythm } from '../lib/effect'

const COMFORT_COLOR = { easy: 'var(--line-relax)', practice: 'var(--line-focus)', hard: 'var(--line-energy)' }

/** Как подействует ритм: шкала «расслабляет — бодрит» и насколько это будет приятно. */
export function EffectCard({ rhythm }: { rhythm: Rhythm }) {
  const effect = useMemo(() => assessRhythm(rhythm), [rhythm])
  const position = (effect.arousal + 100) / 2

  return (
    <section aria-labelledby="effect-title" className="glass rounded-panel p-5 md:p-6">
      <h2 id="effect-title" className="small text-secondary">Как подействует</h2>
      <p aria-live="polite" className="heading mt-2">{effect.title}</p>
      <p className="mt-1 text-[15px] text-secondary">{effect.summary}</p>

      <div className="mt-6" aria-hidden>
        <div
          className="relative h-2 rounded-full"
          style={{ background: 'linear-gradient(90deg, var(--line-sleep), var(--line-relax) 40%, var(--line-focus) 70%, var(--line-energy))' }}
        >
          <span
            className="absolute top-1/2 size-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2"
            style={{
              left: `${position}%`,
              background: 'var(--bg-0)',
              borderColor: 'var(--text-primary)',
              boxShadow: '0 0 16px 2px color-mix(in oklab, var(--text-primary) 30%, transparent)',
              transition: 'left .8s cubic-bezier(.22,.8,.24,1)',
            }}
          />
        </div>
        <div className="small mt-2 flex justify-between text-muted">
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
