export function plural(n: number, one: string, few: string, many: string): string {
  const mod10 = n % 10
  const mod100 = n % 100
  if (mod10 === 1 && mod100 !== 11) return one
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return few
  return many
}

export const minutesWord = (n: number) => `${n} ${plural(n, 'минута', 'минуты', 'минут')}`
export const daysWord = (n: number) => plural(n, 'день', 'дня', 'дней')

/** 95 → «1:35» */
export function clock(seconds: number): string {
  const s = Math.floor(seconds)
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
}

/** Короткая длительность: «40 с», «12 мин», «3 ч 5 мин». */
export function duration(seconds: number): string {
  if (seconds < 60) return `${Math.round(seconds)} с`
  const min = Math.round(seconds / 60)
  if (min < 60) return `${min} мин`
  const rest = min % 60
  return rest ? `${Math.floor(min / 60)} ч ${rest} мин` : `${min / 60} ч`
}
