import { useEffect, useState } from 'react'
import { Dialog } from './Dialog'

const RULES = [
  'Только сидя или лёжа.',
  'Никогда в воде, за рулём или стоя: можно потерять сознание.',
  'Головокружение и покалывание нормальны. Если становится неприятно, сразу остановись и дыши как обычно.',
  'Не подходит при беременности, эпилепсии, проблемах с сердцем и давлением.',
]

interface Props {
  open: boolean
  onClose: () => void
  onAccept: () => void
}

export function SafetyDialog({ open, onClose, onAccept }: Props) {
  const [checked, setChecked] = useState(false)
  const [error, setError] = useState(false)
  useEffect(() => {
    if (open) {
      setChecked(false)
      setError(false)
    }
  }, [open])

  return (
    <Dialog open={open} onClose={onClose} title="Прежде чем начать">
      <ul className="grid gap-3.5">
        {RULES.map((rule) => <li key={rule} className="border-edge not-first:border-t not-first:pt-3.5">{rule}</li>)}
      </ul>
      <label className="mt-6 flex min-h-12 items-center gap-3.5 font-semibold">
        <input
          type="checkbox" className="check" checked={checked}
          aria-invalid={error} aria-describedby={error ? 'safety-error' : undefined}
          onChange={(e) => { setChecked(e.target.checked); setError(false) }}
        />
        Понимаю
      </label>
      <p id="safety-error" role="alert" className="small min-h-5 text-danger">
        {error && 'Отметь «Понимаю», чтобы продолжить.'}
      </p>
      <div className="mt-3 grid gap-2">
        <button
          type="button" className="btn btn-primary" aria-disabled={!checked}
          onClick={() => (checked ? onAccept() : setError(true))}
        >
          Продолжить
        </button>
        <button type="button" className="btn" onClick={onClose}>Не сейчас</button>
      </div>
    </Dialog>
  )
}
