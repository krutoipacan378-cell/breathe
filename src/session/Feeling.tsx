import { useEffect, useRef, useState } from 'react'
import { FEELINGS } from '../data/feelings'
import { clock, duration } from '../lib/format'
import { rateSession, type SessionRecord } from '../store/progress'

export function Feeling({ record, onDone }: { record: SessionRecord; onDone: () => void }) {
  const [mood, setMood] = useState<number>()
  const [note, setNote] = useState('')
  const heading = useRef<HTMLHeadingElement>(null)
  useEffect(() => heading.current?.focus(), [])

  const save = () => {
    rateSession(record.id, mood, note)
    onDone()
  }

  return (
    <form
      className="mx-auto flex min-h-dvh w-full max-w-[520px] flex-col justify-center px-5 py-10"
      onSubmit={(e) => { e.preventDefault(); save() }}
    >
      <p className="num text-secondary">
        {record.completed ? 'Готово. Побудь так ещё немного.' : 'Хорошего понемногу.'} {record.title}, {duration(record.seconds)}.
      </p>
      <h1 ref={heading} tabIndex={-1} className="title mt-3">Как ты себя чувствуешь?</h1>

      {record.retentions.length > 0 && (
        <dl className="num mt-7 flex gap-8">
          {record.retentions.map((seconds, i) => (
            <div key={i} className="flex flex-col-reverse">
              <dt className="small text-secondary">{i + 1}-я задержка</dt>
              <dd className="text-2xl font-light">{clock(seconds)}</dd>
            </div>
          ))}
        </dl>
      )}

      <fieldset className="mt-9">
        <legend className="sr-only">Самочувствие от 1 до 5</legend>
        <div className="-mx-1 grid grid-cols-5">
          {FEELINGS.map(({ value, label }) => (
            <label key={value} className="group flex flex-col items-center gap-2.5 rounded-card py-2 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-[var(--focus-ring)]">
              <input
                type="radio" name="mood" className="sr-only" value={value} checked={mood === value}
                aria-label={`${value} из 5, ${label}`} onChange={() => setMood(value)}
              />
              <span
                data-phase="inhale" aria-hidden
                className="relative grid size-14 place-items-center rounded-full border border-control transition-[border-color,transform] duration-500 group-has-checked:scale-110 group-has-checked:border-primary"
              >
                <span
                  className="rounded-full"
                  style={{
                    width: 12 + value * 6, height: 12 + value * 6, opacity: 0.35 + value * 0.13,
                    background: 'radial-gradient(circle at 50% 40%, var(--core), var(--mid) 50%, var(--glow))',
                  }}
                />
              </span>
              <span className="small text-secondary transition-colors group-has-checked:text-primary">{label}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <label className="mt-8 grid gap-2">
        <span className="text-secondary">Заметка</span>
        <textarea
          className="field min-h-24 resize-none" maxLength={500} value={note}
          placeholder="Например: руки тёплые, в голове тихо" onChange={(e) => setNote(e.target.value)}
        />
      </label>

      <div className="mt-7 grid gap-2">
        <button type="submit" className="btn btn-primary min-h-14">Сохранить</button>
        <button type="button" className="btn" onClick={onDone}>Пропустить</button>
      </div>
    </form>
  )
}
