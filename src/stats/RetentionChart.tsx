import { useState } from 'react'
import { clock } from '../lib/format'
import { shortDate } from '../lib/dates'
import type { RetentionPoint } from '../lib/stats'

/** Сколько последних сессий помещается на графике. */
const LIMIT = 30

/** Лучшая задержка каждой сессии. Одна линия, подписаны рекорд и последняя точка. */
export function RetentionChart({ points: all }: { points: RetentionPoint[] }) {
  const points = all.slice(-LIMIT)
  const [hover, setHover] = useState<number | null>(null)
  const [table, setTable] = useState(false)

  const record = points.reduce((a, b) => (b.best > a.best ? b : a))
  const last = points.at(-1)!
  const top = Math.max(60, Math.ceil(record.best / 30) * 30)
  const ticks = [0, top / 2, top]
  const left = (i: number) => (points.length === 1 ? 50 : (i / (points.length - 1)) * 100)
  const bottom = (value: number) => (value / top) * 100
  const active = hover === null ? null : points[hover]!
  const line = points.map((p, i) => `${left(i)},${100 - bottom(p.best)}`).join(' ')

  const follow = (e: React.PointerEvent<HTMLDivElement>) => {
    const box = e.currentTarget.getBoundingClientRect()
    const ratio = Math.min(1, Math.max(0, (e.clientX - box.left) / box.width))
    setHover(Math.round(ratio * (points.length - 1)))
  }

  return (
    <figure data-category="energy">
      <figcaption className="num text-secondary">
        Последняя {clock(last.best)}, рекорд {clock(record.best)} ({shortDate(record.date)})
      </figcaption>
      <div aria-hidden className="num mt-9 flex gap-3">
        <div className="small relative h-44 w-9 flex-none text-muted">
          {ticks.map((t) => (
            <span key={t} className="absolute right-0 translate-y-1/2" style={{ bottom: `${bottom(t)}%` }}>{clock(t)}</span>
          ))}
        </div>
        <div className="relative mx-2 h-44 flex-1 touch-pan-y" onPointerMove={follow} onPointerDown={follow} onPointerLeave={() => setHover(null)}>
          {ticks.map((t) => <i key={t} className="absolute -inset-x-2 h-px bg-edge" style={{ bottom: `${bottom(t)}%` }} />)}
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full overflow-visible">
            <defs>
              <linearGradient id="retention-fill" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0" stopColor="var(--line)" stopOpacity={0.32} />
                <stop offset="1" stopColor="var(--line)" stopOpacity={0} />
              </linearGradient>
            </defs>
            <polygon fill="url(#retention-fill)" points={`${left(0)},100 ${line} ${left(points.length - 1)},100`} />
            <polyline points={line} fill="none" stroke="var(--line)" strokeOpacity={0.16} strokeWidth={9} strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
            <polyline
              points={line}
              fill="none" stroke="var(--line)" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
          {points.map((p, i) => (p === record || p === last || i === hover || points.length <= 8) && (
            <i
              key={p.id} className="absolute -mb-[5px] -ml-[5px] size-2.5 rounded-full bg-line shadow-[0_0_0_2px_var(--surface-solid)]"
              style={{ left: `${left(i)}%`, bottom: `${bottom(p.best)}%` }}
            />
          ))}
          {active && hover !== null && (
            <>
              <i className="absolute inset-y-0 w-px bg-control" style={{ left: `${left(hover)}%` }} />
              <span
                className="small absolute -top-8 whitespace-nowrap rounded-lg bg-surface px-2.5 py-1"
                style={{ left: `${left(hover)}%`, transform: `translateX(-${left(hover)}%)` }}
              >
                {clock(active.best)}, {shortDate(active.date)}
              </span>
            </>
          )}
        </div>
      </div>
      <button type="button" className="small mt-5 min-h-11 underline underline-offset-4" aria-expanded={table} onClick={() => setTable(!table)}>
        {table ? 'Скрыть данные' : 'Показать данные'}
      </button>
      {table && (
        <table className="num w-full text-left text-[15px]">
          <thead className="small text-muted"><tr><th className="py-1.5 font-medium">День</th><th className="font-medium">Лучшая задержка</th></tr></thead>
          <tbody>
            {points.toReversed().map((p) => (
              <tr key={p.id} className="border-t border-edge"><td className="py-2">{shortDate(p.date)}</td><td>{clock(p.best)}</td></tr>
            ))}
          </tbody>
        </table>
      )}
    </figure>
  )
}
