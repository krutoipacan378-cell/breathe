import { useState } from 'react'
import { feelingLabel } from '../data/feelings'
import { shortDate } from '../lib/dates'
import { duration } from '../lib/format'
import type { SessionRecord } from '../store/progress'

const FIRST = 6

/** Список сессий: самочувствие кружком нужного размера и словом. */
export function MoodHistory({ sessions }: { sessions: SessionRecord[] }) {
  const [all, setAll] = useState(false)
  const rated = sessions.filter((s) => s.mood || s.note).toReversed()
  if (rated.length === 0) {
    return <p className="text-secondary">Отмечай самочувствие после практики, и здесь будет видно, что тебе помогает.</p>
  }
  return (
    <>
      <ul>
        {(all ? rated : rated.slice(0, FIRST)).map((s) => (
          <li key={s.id} className="flex gap-4 border-edge py-3.5 not-first:border-t">
            <span data-phase="inhale" aria-hidden className="grid size-10 flex-none place-items-center">
              {s.mood && (
                <i
                  className="rounded-full"
                  style={{
                    width: 8 + s.mood * 5, height: 8 + s.mood * 5, opacity: 0.4 + s.mood * 0.12,
                    background: 'radial-gradient(circle at 50% 40%, var(--core), var(--mid) 50%, var(--glow))',
                  }}
                />
              )}
            </span>
            <div className="min-w-0 flex-1">
              <p>{s.mood ? feelingLabel(s.mood) : 'Без оценки'}</p>
              {s.note && <p className="break-words text-secondary">{s.note}</p>}
              <p className="small num text-muted">{s.title}, {duration(s.seconds)}</p>
            </div>
            <time className="small num pt-1 text-muted" dateTime={s.startedAt}>{shortDate(new Date(s.startedAt))}</time>
          </li>
        ))}
      </ul>
      {!all && rated.length > FIRST && (
        <button type="button" className="btn btn-quiet mt-3" onClick={() => setAll(true)}>Показать все</button>
      )}
    </>
  )
}
