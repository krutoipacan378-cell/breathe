import { describe, expect, it } from 'vitest'
import type { SessionRecord } from '../store/progress'
import { plural } from './format'
import { currentStreak, heatmapWeeks } from './stats'

const at = (y: number, m: number, d: number): SessionRecord => ({
  id: `${y}${m}${d}`,
  practiceId: 'box',
  title: '',
  startedAt: new Date(y, m - 1, d, 23, 50).toISOString(),
  seconds: 300,
  completed: true,
  retentions: [],
})

describe('stats', () => {
  it('серия держится до конца следующего дня', () => {
    const list = [at(2026, 2, 27), at(2026, 2, 28), at(2026, 3, 1)]
    expect(currentStreak(list, new Date(2026, 2, 1, 23, 59))).toBe(3)
    expect(currentStreak(list, new Date(2026, 2, 2, 10))).toBe(3)
    expect(currentStreak(list, new Date(2026, 2, 3, 10))).toBe(0)
    expect(currentStreak([], new Date())).toBe(0)
  })
  it('хитмап: последняя неделя содержит сегодня', () => {
    const weeks = heatmapWeeks([at(2026, 3, 1)], 4, new Date(2026, 2, 1))
    const last = weeks[3]![6]!
    expect(last.key).toBe('2026-03-01')
    expect(last.intensity).toBe(2)
  })
  it('склоняет числа', () => {
    const f = (n: number) => plural(n, 'день', 'дня', 'дней')
    expect([1, 2, 5, 11, 21, 112].map(f)).toEqual(['день', 'дня', 'дней', 'дней', 'день', 'дней'])
  })
})
