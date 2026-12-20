import type { Practice } from '../data/types'
import { estimateSeconds } from '../engine/timeline'
import { minutesWord } from './format'

/** «5 минут», а для раундов «около 12 минут». */
export function practiceLength(practice: Practice, amount = practice.plan.initial): string {
  if (practice.plan.type === 'minutes') return minutesWord(amount)
  const seconds = estimateSeconds(practice, amount)
  if (seconds < 60) return `${Math.round(seconds)} секунд`
  return `около ${Math.round(seconds / 60)} ${Math.round(seconds / 60) % 10 === 1 && Math.round(seconds / 60) % 100 !== 11 ? 'минуты' : 'минут'}`
}

/** Практики, от которых может повести голову: перед первым запуском показываем правила. */
export const needsSafety = ({ category }: Practice) => category === 'energy' || category === 'float'

/** Есть серии со счётом дыханий: такие практики идут раундами и отмечаются колокольчиком. */
export const hasSeries = ({ program }: Practice) => program.some((block) => block.counted)

export const isAllowedAmount = (practice: Practice, amount: number) =>
  practice.plan.options.includes(amount)
