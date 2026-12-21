import { describe, expect, it } from 'vitest'
import { assessRhythm, breathsPerMinute, rhythmFor } from './effect'

const r = (inhale: number, holdFull: number, exhale: number, holdEmpty: number) =>
  assessRhythm({ inhale, holdFull, exhale, holdEmpty })

describe('оценка эффекта', () => {
  it('длинный выдох успокаивает', () => {
    expect(['calm', 'deep']).toContain(r(4, 0, 8, 0).tone)
    expect(['calm', 'deep']).toContain(r(4, 7, 8, 0).tone)
  })
  it('ровные ритмы уравновешивают', () => {
    expect(r(4, 4, 4, 4).tone).toBe('balance')
    expect(r(5.5, 0, 5.5, 0).tone).toBe('balance')
  })
  it('частое дыхание бодрит, но может быть неприятно', () => {
    const fast = r(1, 0, 1, 0)
    expect(fast.tone).toBe('charge')
    expect(fast.comfortLevel).toBe('hard')
    expect(r(4, 0, 2, 0).tone).toBe('lift')
  })
  it('долгие задержки отмечаются как трудные', () => {
    const hard = r(4, 20, 6, 15)
    expect(hard.comfortLevel).toBe('hard')
    expect(hard.tip).toBeTruthy()
  })
  it('обычные ритмы комфортны', () => {
    expect(r(4, 2, 6, 0).comfortLevel).toBe('easy')
  })
})

it('склоняет «вдох»', () => {
  expect(breathsPerMinute(5)).toBe('5 вдохов в минуту')
  expect(breathsPerMinute(2)).toBe('2 вдоха в минуту')
  expect(breathsPerMinute(1.4)).toBe('1,4 вдоха в минуту')
})

describe('подбор ритма под эффект', () => {
  it('попадает в нужное состояние и не делает неприятно без нужды', () => {
    for (const target of [-55, -30, 0, 30, 55]) {
      const effect = assessRhythm(rhythmFor(target))
      expect(Math.abs(effect.arousal - target), `цель ${target}`).toBeLessThanOrEqual(12)
      expect(effect.comfortLevel, `цель ${target}`).toBe('easy')
    }
  })
  it('справа бодрит сильнее, чем слева', () => {
    const left = assessRhythm(rhythmFor(-60)).arousal
    const right = assessRhythm(rhythmFor(60)).arousal
    expect(right).toBeGreaterThan(left + 90)
  })
})
