export const FEELINGS = [
  { value: 1, label: 'Тяжело' },
  { value: 2, label: 'Так себе' },
  { value: 3, label: 'Нормально' },
  { value: 4, label: 'Хорошо' },
  { value: 5, label: 'Легко' },
]
export const feelingLabel = (value: number) => FEELINGS.find((f) => f.value === value)?.label ?? ''
