import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { arousalAt, assessRhythm, breathsPerMinute, COMFORT_LABEL, effectPosition, rhythmFor, type Rhythm } from '../lib/effect'

const COMFORT_COLOR = { easy: 'var(--line-relax)', practice: 'var(--line-focus)', hard: 'var(--line-energy)' }

/** Как подействует ритм: шкала «расслабляет — бодрит» и насколько это будет приятно. */
interface Props {
  rhythm: Rhythm
  /** Если задано, метку можно тянуть: ритм подбирается под выбранный эффект. */
  onTune?: (rhythm: Rhythm) => void
}

export function EffectCard({ rhythm, onTune }: Props) {
  const effect = useMemo(() => assessRhythm(rhythm), [rhythm])
  // Пока тянешь, метка идёт за пальцем, а не прыгает к ближайшему ритму.
  const [drag, setDrag] = useState<number | null>(null)
  const position = (drag ?? effectPosition(effect.arousal)) * 100
  const svg = useRef<SVGSVGElement>(null)
  const frame = useRef(0)

  // Последняя цель с бегунка. Сбрасывается, если ритм поменяли кнопками.
  const aim = useRef<number | null>(null)
  const produced = useRef('')
  useEffect(() => {
    if (JSON.stringify(rhythm) !== produced.current) aim.current = null
  }, [rhythm])
  const tuneTo = (at: number) => {
    if (!onTune) return
    aim.current = at
    cancelAnimationFrame(frame.current)
    frame.current = requestAnimationFrame(() => {
      const next = rhythmFor(arousalAt(at))
      produced.current = JSON.stringify({ inhale: next.inhale, holdFull: next.holdFull, exhale: next.exhale, holdEmpty: next.holdEmpty })
      onTune(next)
    })
  }
  /** Позиция на дуге (0 слева, 1 справа) по точке указателя. */
  const positionAt = (e: React.PointerEvent) => {
    const box = svg.current!.getBoundingClientRect()
    const x = ((e.clientX - box.left) / box.width) * 220 - 110
    const y = 110 - ((e.clientY - box.top) / box.height) * 120
    const angle = y < 0 ? (x < 0 ? Math.PI : 0) : Math.atan2(y, x)
    return 1 - angle / Math.PI
  }
  const move = (e: React.PointerEvent) => {
    const at = positionAt(e)
    setDrag(at)
    tuneTo(at)
  }
  const onKeyDown = (e: React.KeyboardEvent) => {
    const steps: Record<string, number> = { ArrowRight: 0.1, ArrowUp: 0.1, ArrowLeft: -0.1, ArrowDown: -0.1, PageUp: 0.25, PageDown: -0.25 }
    // Быстрые нажатия считаем от последней цели, а не от ещё не обновлённого ритма.
    const base = aim.current ?? effectPosition(effect.arousal)
    const at = e.key === 'Home' ? 0 : e.key === 'End' ? 1 : e.key in steps ? Math.min(1, Math.max(0, base + steps[e.key]!)) : null
    if (at === null) return
    e.preventDefault()
    tuneTo(at)
  }
  const tunable = Boolean(onTune)
  // Карточка бывает на странице дважды (телефон и широкий экран): у градиента свой id.
  const spectrum = useId()

  return (
    <section aria-labelledby="effect-title" className="glass relative isolate overflow-hidden rounded-panel p-5 md:p-6">
      <span aria-hidden className="effect-aura" style={{ '--at': `${position}%` } as React.CSSProperties} />
      <h2 id="effect-title" className="small text-secondary">Как подействует</h2>
      <p aria-live="polite" className="mt-2 font-display text-[34px] leading-[1.05] md:text-[40px]">{effect.title}</p>
      <p className="mt-1 text-[15px] text-secondary">{effect.summary}</p>

      {/* Дуга-спектр от сна до бодрости, по ней скользит светящаяся метка. */}
      <div className="mx-auto mt-5 max-w-[340px]">
        <svg
          ref={svg} viewBox="0 0 220 120"
          className={`w-full overflow-visible ${tunable ? 'effect-dial' : ''}`}
          {...(tunable
            ? {
                role: 'slider', tabIndex: 0, 'aria-label': 'Нужный эффект: от расслабления к бодрости',
                'aria-valuemin': 0, 'aria-valuemax': 100, 'aria-valuenow': Math.round(position), 'aria-valuetext': effect.title,
                onKeyDown,
                onMouseDown: (e: React.MouseEvent) => e.preventDefault(),
                onPointerDown: (e: React.PointerEvent<SVGSVGElement>) => { e.currentTarget.setPointerCapture(e.pointerId); move(e) },
                onPointerMove: (e: React.PointerEvent<SVGSVGElement>) => { if (drag !== null) move(e) },
                onPointerUp: () => setDrag(null),
                onPointerCancel: () => setDrag(null),
              }
            : { 'aria-hidden': true })}
        >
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
          <g className="effect-marker" style={{ transform: `rotate(${position * 1.8 - 90}deg)`, transition: drag === null ? undefined : 'none' }}>
            <circle cx="110" cy="20" r="14" fill="var(--text-primary)" opacity=".14" />
            <circle cx="110" cy="20" r="7" fill="var(--text-primary)" />
          </g>
        </svg>
        <div aria-hidden className={`small flex ${tunable ? 'mt-2' : '-mt-3'} justify-between px-1 text-muted`}>
          <span>Расслабляет</span><span>Бодрит</span>
        </div>
        {tunable && <p className="small mt-2 text-center text-muted">Потяни метку, и ритм подстроится</p>}
      </div>

      <p className="mt-5 flex items-center gap-2.5 text-[15px]">
        <i aria-hidden className="size-2.5 rounded-full" style={{ background: COMFORT_COLOR[effect.comfortLevel] }} />
        <span>{COMFORT_LABEL[effect.comfortLevel]}</span>
        <span className="num ml-auto text-muted">{breathsPerMinute(effect.rate)}</span>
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
