import { useEffect, useRef, useState } from 'react'
import { FEELINGS } from '../data/feelings'
import { Ambient } from '../components/Orb'
import type { Mood } from '../lib/light'
import { clock, duration } from '../lib/format'
import { rateSession, type SessionRecord } from '../store/progress'

export function Feeling({ record, mood, onDone }: { record: SessionRecord; mood: Mood; onDone: () => void }) {
  const [feeling, setFeeling] = useState<number>()
  const [note, setNote] = useState('')
  const heading = useRef<HTMLHeadingElement>(null)
  useEffect(() => heading.current?.focus(), [])

  const save = () => {
    rateSession(record.id, feeling, note)
    onDone()
  }

  return (
    <form
      className="intro mx-auto flex min-h-dvh w-full max-w-[520px] flex-col justify-center px-5 py-10"
      onSubmit={(e) => { e.preventDefault(); save() }}
    >
      <Ambient mood={mood} quiet={0.62} />
      <p className="intro-rise num text-secondary" style={{ '--i': 6 } as React.CSSProperties}>
        {record.completed ? 'Готово. Побудь так ещё немного.' : 'Хорошего понемногу.'} {record.title}, {duration(record.seconds)}.
      </p>
      <h1 ref={heading} tabIndex={-1} className="intro-rise title mt-3" style={{ '--i': 9 } as React.CSSProperties}>Как ты себя чувствуешь?</h1>

      {record.retentions.length > 0 && (
        <dl className="intro-rise num mt-7 flex gap-8" style={{ '--i': 12 } as React.CSSProperties}>
          {record.retentions.map((seconds, i) => (
            <div key={i} className="flex flex-col-reverse">
              <dt className="small text-secondary">{i + 1}-я задержка</dt>
              <dd className="text-[34px] font-[250] leading-tight tracking-[-0.02em]">{clock(seconds)}</dd>
            </div>
          ))}
        </dl>
      )}

      <fieldset className="intro-rise mt-9" style={{ '--i': 15 } as React.CSSProperties}>
        <legend className="sr-only">Самочувствие от 1 до 5</legend>
        <div className="-mx-1 grid grid-cols-5">
          {FEELINGS.map(({ value, label }) => (
            <label key={value} className="group flex flex-col items-center gap-2.5 rounded-card py-2 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-[var(--focus-ring)]">
              <input
                type="radio" name="mood" className="sr-only" value={value} checked={feeling === value}
                aria-label={`${value} из 5, ${label}`} onChange={() => setFeeling(value)}
              />
              <span
                aria-hidden
                className="mood-orb relative grid size-14 place-items-center rounded-full border border-control group-has-checked:border-transparent"
              >
                <span
                  className="mood-core rounded-full"
                  style={{
                    width: 12 + value * 6, height: 12 + value * 6, opacity: 0.35 + value * 0.13,
                    background: 'radial-gradient(circle at 42% 34%, var(--core), var(--mid) 52%, var(--glow))',
                    boxShadow: `0 0 ${value * 4}px ${value - 1}px color-mix(in srgb, var(--mid) ${value * 9}%, transparent)`,
                  }}
                />
              </span>
              <span className="small text-secondary transition-colors group-has-checked:text-primary">{label}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <label className="intro-rise mt-8 grid gap-2" style={{ '--i': 18 } as React.CSSProperties}>
        <span className="text-secondary">Заметка</span>
        <textarea
          className="field min-h-24 resize-none" maxLength={500} value={note}
          placeholder="Например: руки тёплые, в голове тихо" onChange={(e) => setNote(e.target.value)}
        />
      </label>

      <div className="intro-rise mt-7 grid gap-2" style={{ '--i': 21 } as React.CSSProperties}>
        <button type="submit" className="btn btn-primary min-h-14">Сохранить</button>
        <button type="button" className="btn" onClick={onDone}>Пропустить</button>
      </div>
    </form>
  )
}
