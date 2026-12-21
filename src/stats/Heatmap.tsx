import { useMemo, useState } from 'react'
import { duration } from '../lib/format'
import { heatmapWeeks, type HeatDay } from '../lib/stats'
import type { SessionRecord } from '../store/progress'

const WEEKS = 26
/** На телефоне видны последние 13 недель. */
const PHONE_WEEKS = 13
const DAYS = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс']

const describe = ({ date, seconds }: HeatDay) =>
  `${date.toLocaleDateString('ru', { day: 'numeric', month: 'long' })}: ${seconds ? duration(seconds) : 'без практики'}`

export function Heatmap({ sessions }: { sessions: SessionRecord[] }) {
  const weeks = useMemo(() => heatmapWeeks(sessions, WEEKS), [sessions])
  const [picked, setPicked] = useState<HeatDay | null>(null)

  return (
    <div>
      <table className="-m-1 w-[calc(100%+8px)] table-fixed border-separate border-spacing-1" onPointerLeave={() => setPicked(null)}>
        <caption className="sr-only">Минуты практики по дням</caption>
        <tbody>
          {DAYS.map((name, d) => (
            <tr key={name}>
              <th scope="row" className="small w-7 text-left font-medium text-muted">
                <span className={d % 2 ? 'sr-only' : ''}>{name}</span>
              </th>
              {weeks.map((week, w) => {
                const day = week[d]!
                return (
                  <td
                    key={day.key}
                    className={`p-0 ${w < WEEKS - PHONE_WEEKS ? 'hidden md:table-cell' : ''}`}
                    onPointerEnter={() => !day.future && setPicked(day)}
                    onPointerDown={() => !day.future && setPicked(day)}
                  >
                    {!day.future && (
                      <div
                        data-level={day.intensity}
                        className={`heat-cell aspect-square rounded-[30%] ${picked?.key === day.key ? 'is-picked' : ''}`}
                        style={{ background: `var(--heat-${day.intensity})` }}
                      >
                        {day.seconds > 0 && <span className="sr-only">{describe(day)}</span>}
                      </div>
                    )}
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <div aria-hidden className="small num mt-4 flex min-h-5 items-center justify-between gap-3 text-secondary">
        <span>{picked ? describe(picked) : 'Коснись дня, чтобы узнать время'}</span>
        <span className="flex items-center gap-1">
          меньше
          {[0, 1, 2, 3, 4].map((n) => <i key={n} className="size-3 rounded-[3px]" style={{ background: `var(--heat-${n})` }} />)}
          больше
        </span>
      </div>
    </div>
  )
}
