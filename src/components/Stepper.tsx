import { useEffect, useState } from 'react'
import { Icon } from './Icon'

interface Props {
  label: string
  unit?: string
  value: number
  min: number
  max: number
  step: number
  onChange: (value: number) => void
}

const show = (n: number) => String(n).replace('.', ',')

export function Stepper({ label, unit, value, min, max, step, onChange }: Props) {
  const [draft, setDraft] = useState(show(value))
  useEffect(() => setDraft(show(value)), [value])

  const commitDraft = () => commit(Number(draft.replace(',', '.') || NaN))
  const commit = (next: number) => {
    const clean = Number.isFinite(next) ? Math.min(max, Math.max(min, Math.round(next / step) * step)) : value
    onChange(clean)
    setDraft(show(clean))
  }

  return (
    <div role="group" aria-label={label} className="flex min-h-[68px] items-center justify-between gap-3 border-edge not-first:border-t">
      <span className="leading-snug">{label}</span>
      <div className="-mr-2 flex items-center">
        <button type="button" className="icon-btn" aria-label={`Меньше: ${label}`} aria-disabled={value <= min} style={{ opacity: value <= min ? 0.4 : 1 }} onClick={() => commit(value - step)}>
          <Icon name="minus" />
        </button>
        <input
          className="num h-11 w-12 rounded-field bg-transparent text-center text-xl font-light" inputMode="decimal"
          aria-label={unit ? `${label}, секунд` : label} value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onFocus={(e) => e.target.select()}
          onBlur={commitDraft}
          // Enter отправляет форму, не снимая фокус: сначала принимаем число.
          onKeyDown={(e) => e.key === 'Enter' && commitDraft()}
        />
        {unit && <span aria-hidden className="-ml-1 w-3 text-muted">{unit}</span>}
        <button type="button" className="icon-btn" aria-label={`Больше: ${label}`} aria-disabled={value >= max} style={{ opacity: value >= max ? 0.4 : 1 }} onClick={() => commit(value + step)}>
          <Icon name="create" />
        </button>
      </div>
    </div>
  )
}
