import { describe, expect, it } from 'vitest'
import { COURSES } from '../data/courses'
import { PRACTICES } from '../data/practices'
import { SessionEngine, type SessionStatus } from './SessionEngine'
import { buildTimeline, estimateSeconds } from './timeline'

const byId = (id: string) => PRACTICES.find((p) => p.id === id)!

function setup(id: string, amount: number) {
  let t = 1000
  const starts: { index: number; at: number }[] = []
  const statuses: SessionStatus[] = []
  const engine = new SessionEngine(
    buildTimeline(byId(id), amount),
    { onStep: (s) => starts.push({ index: s.index, at: t }), onStatus: (s) => statuses.push(s) },
    () => t,
  )
  return { engine, starts, statuses, advance: (s: number) => ((t += s), engine.tick()) }
}

describe('timeline', () => {
  it('стыкует уровни и время у всех практик', () => {
    for (const p of PRACTICES) {
      for (const amount of p.plan.options) {
        const { steps, nominalSeconds } = buildTimeline(p, amount)
        steps.forEach((s, i) => {
          if (i) expect(s.from).toBe(steps[i - 1]!.to)
          expect(s.seconds).toBeGreaterThan(0)
        })
        expect(nominalSeconds).toBeCloseTo(estimateSeconds(p, amount), 5)
        if (p.plan.type === 'minutes') {
          expect(Math.abs(nominalSeconds - amount * 60)).toBeLessThan(46)
        }
      }
    }
  })

  it('замедление: последний цикл длиннее первого', () => {
    const { steps } = buildTimeline(byId('dissolve'), 10)
    expect(steps[0]!.seconds).toBe(4)
    expect(steps.at(-2)!.seconds).toBe(7)
    expect(steps.every((s, i) => i < 2 || s.seconds >= steps[i - 2]!.seconds)).toBe(true)
  })

  it('метод Вима Хофа: 3 раунда и 3 открытые задержки', () => {
    const { steps } = buildTimeline(byId('wim-hof'), 30)
    expect(steps.filter((s) => s.open)).toHaveLength(3)
    expect(steps.filter((s) => s.count)).toHaveLength(3 * 30 * 2)
  })
})

describe('курсы', () => {
  it('ссылаются на настоящие практики с допустимым объёмом', () => {
    for (const course of COURSES) {
      for (const day of course.days) {
        const practice = byId(day.practiceId)
        expect(practice, day.practiceId).toBeDefined()
        expect(practice.plan.options, `${course.id}: ${day.practiceId}`).toContain(day.amount)
      }
    }
  })
})

describe('SessionEngine', () => {
  it('отсчитывает 3 секунды и стартует', () => {
    const { engine, advance } = setup('box', 3)
    engine.start()
    expect(advance(2.5).status).toBe('countdown')
    const f = advance(0.6)
    expect(f.status).toBe('running')
    expect(f.elapsed).toBeCloseTo(0.1)
  })

  it('не копит ошибку при рваных кадрах', () => {
    const { engine, advance } = setup('coherent', 15)
    engine.start()
    let total = 0
    for (let i = 0; total < 603; i++) {
      const dt = 0.007 + (i % 13) * 0.011
      total += dt
      advance(dt)
    }
    const active = total - 3
    const f = engine.tick()
    expect(f.step.index).toBe(Math.floor(active / 5.5))
    expect(f.stepElapsed).toBeCloseTo(active % 5.5, 6)
  })

  it('догоняет после долгого простоя вкладки', () => {
    const { engine, advance } = setup('box', 5)
    engine.start()
    expect(advance(3 + 4 * 7 + 1).step.index).toBe(7)
  })

  it('пауза останавливает время, в том числе на отсчёте', () => {
    const { engine, advance } = setup('box', 3)
    engine.start()
    advance(1)
    engine.pause()
    expect(advance(50).countdown).toBeCloseTo(2)
    engine.resume()
    expect(engine.status).toBe('countdown')
    advance(4)
    engine.pause()
    advance(100)
    engine.resume()
    expect(engine.tick().elapsed).toBeCloseTo(2)
  })

  it('открытая задержка ждёт человека и запоминается', () => {
    const { engine, advance } = setup('wim-hof', 30)
    engine.start()
    advance(3 + 30 * 3.3 + 3 + 0.001)
    expect(engine.step.open).toBe(true)
    advance(92.4)
    expect(engine.step.open).toBe(true)
    engine.release()
    expect(engine.retentions[0]).toBeCloseTo(92.4, 1)
    expect(engine.step.kind).toBe('inhale')
    expect(engine.tick().stepElapsed).toBeCloseTo(0)
  })

  it('прерванная задержка сохраняется', () => {
    const { engine, advance } = setup('wim-hof', 30)
    engine.start()
    advance(3 + 30 * 3.3 + 3 + 40)
    engine.stop()
    expect(engine.retentions[0]).toBeCloseTo(40, 1)
  })

  it('завершается точно в конце', () => {
    const { engine, advance, statuses } = setup('box', 3)
    engine.start()
    const f = advance(10_000)
    expect(f.status).toBe('done')
    expect(f.sessionProgress).toBe(1)
    expect(f.elapsed).toBe(176)
    expect(statuses).toEqual(['countdown', 'running', 'done'])
  })
})
