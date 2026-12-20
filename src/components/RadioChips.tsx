interface Props {
  legend: string
  name: string
  options: { value: string; label: string }[]
  value: string
  onChange: (value: string) => void
}

export function RadioChips({ legend, name, options, value, onChange }: Props) {
  return (
    <fieldset>
      <legend className="mb-3 text-secondary">{legend}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => (
          <label key={option.value}>
            <input
              type="radio" name={name} className="sr-only" value={option.value}
              checked={option.value === value} onChange={() => onChange(option.value)}
            />
            <span className="chip num min-w-[60px]">{option.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}
