import { plural } from './format'

/**
 * Оценка эффекта своей практики по физиологии дыхания.
 * Работает без сети: длинный выдох и медленный ритм успокаивают,
 * быстрый ритм и вдох длиннее выдоха бодрят, долгие задержки и
 * очень частое дыхание могут быть неприятны.
 */
export interface Rhythm {
  inhale: number
  holdFull: number
  exhale: number
  holdEmpty: number
}

export type Tone = 'deep' | 'calm' | 'balance' | 'lift' | 'charge'
export type Comfort = 'easy' | 'practice' | 'hard'

export interface Effect {
  /** От −100 (глубокое расслабление) до +100 (сильная бодрость). */
  arousal: number
  /** От 0 (скорее неприятно) до 100 (легко и приятно). */
  comfort: number
  tone: Tone
  comfortLevel: Comfort
  title: string
  summary: string
  /** Вдохов в минуту. */
  rate: number
  reasons: { text: string; good: boolean }[]
  tip: string | null
}

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v))
const fmt = (n: number) => String(Math.round(n * 10) / 10).replace('.', ',')

/** «5 вдохов», «1,5 вдоха», «2 вдоха» */
export function breathsPerMinute(rate: number) {
  const n = Math.round(rate * 10) / 10
  const word = Number.isInteger(n) ? plural(n, 'вдох', 'вдоха', 'вдохов') : 'вдоха'
  return `${fmt(n)} ${word} в минуту`
}

const TONES: Record<Tone, { title: string; summary: string }> = {
  deep: { title: 'Глубоко расслабляет', summary: 'Замедляет пульс, тянет в сон или в ватное состояние.' },
  calm: { title: 'Успокаивает', summary: 'Снимает напряжение и тревогу, мысли становятся тише.' },
  balance: { title: 'Уравновешивает', summary: 'Ровное спокойное внимание: ни сонно, ни взвинченно.' },
  lift: { title: 'Мягко бодрит', summary: 'Добавляет ясности и немного энергии.' },
  charge: { title: 'Сильно бодрит', summary: 'Резко поднимает тонус, как холодный душ.' },
}

export const COMFORT_LABEL: Record<Comfort, string> = {
  easy: 'Комфортно',
  practice: 'Нужна привычка',
  hard: 'Может быть неприятно',
}

export function assessRhythm({ inhale, holdFull, exhale, holdEmpty }: Rhythm): Effect {
  const cycle = inhale + holdFull + exhale + holdEmpty
  const rate = 60 / cycle
  const ratio = exhale / inhale
  const reasons: Effect['reasons'] = []
  const fixes: { weight: number; tip: string }[] = []

  // Насколько практика успокаивает или бодрит.
  let arousal = 0
  arousal += clamp((1 - ratio) * 45, -40, 30)
  arousal += clamp((rate - 7) * 3, -15, 45)
  arousal += Math.min(holdFull, 15) * 1.2
  arousal -= Math.min(holdEmpty, 6) * 2
  if (holdEmpty > 6) arousal += (holdEmpty - 6) * 1.5
  arousal = Math.round(clamp(arousal, -100, 100))

  if (ratio >= 1.4) reasons.push({ good: true, text: `Выдох в ${fmt(ratio)} раза длиннее вдоха: это включает режим отдыха.` })
  else if (ratio <= 0.75) reasons.push({ good: true, text: 'Вдох длиннее выдоха: это слегка разгоняет нервную систему.' })
  else reasons.push({ good: true, text: 'Вдох и выдох почти равны: ритм ровный, без перекоса.' })

  if (rate <= 7 && rate >= 3) reasons.push({ good: true, text: `${breathsPerMinute(rate)}: медленно, сердце и дыхание входят в резонанс.` })
  else if (rate > 14) reasons.push({ good: true, text: `${breathsPerMinute(rate)}: это быстрее обычного, отсюда бодрость.` })
  if (holdEmpty > 0 && holdEmpty <= 6) reasons.push({ good: true, text: 'Короткая пауза после выдоха углубляет расслабление.' })

  // Насколько это будет приятно.
  let comfort = 100
  if (rate > 20) {
    comfort -= (rate - 20) * 4 + 20
    reasons.push({ good: false, text: 'Очень частое дыхание может вызвать головокружение и покалывание в руках.' })
    fixes.push({ weight: rate, tip: 'Сделай вдох и выдох хотя бы по 1,5 секунды или дыши так не дольше пары минут.' })
  }
  if (cycle > 20) {
    comfort -= Math.min(30, (cycle - 20) * 1.5)
    reasons.push({ good: false, text: 'Цикл очень длинный, может не хватать воздуха.' })
    fixes.push({ weight: cycle - 20, tip: 'Сократи цикл до 15–20 секунд, эффект останется, а дышать станет легче.' })
  }
  if (holdFull > 10) {
    comfort -= (holdFull - 10) * 3
    reasons.push({ good: false, text: 'Долгая задержка на вдохе создаёт напряжение в груди и голове.' })
    fixes.push({ weight: holdFull, tip: `Задержку после вдоха лучше уменьшить до 7–10 секунд.` })
  }
  if (holdEmpty > 6) {
    comfort -= (holdEmpty - 6) * 4
    reasons.push({ good: false, text: 'Задержка на пустых лёгких даётся труднее всего: может появиться тревога.' })
    fixes.push({ weight: holdEmpty * 1.5, tip: 'Задержку после выдоха лучше держать в пределах 2–6 секунд.' })
  }
  if (inhale > 10) {
    comfort -= (inhale - 10) * 2
    fixes.push({ weight: inhale - 8, tip: 'Вдох дольше 10 секунд трудно растянуть плавно, попробуй 6–8.' })
  }
  if (ratio > 3) {
    comfort -= (ratio - 3) * 6
    fixes.push({ weight: ratio * 2, tip: 'Выдох больше чем втрое длиннее вдоха трудно контролировать, удлини вдох.' })
  }
  comfort = Math.round(clamp(comfort, 0, 100))

  const tone: Tone = arousal < -45 ? 'deep' : arousal < -20 ? 'calm' : arousal <= 15 ? 'balance' : arousal <= 40 ? 'lift' : 'charge'
  const comfortLevel: Comfort = comfort >= 75 ? 'easy' : comfort >= 50 ? 'practice' : 'hard'

  let tip = fixes.sort((a, b) => b.weight - a.weight)[0]?.tip ?? null
  if (!tip && tone === 'balance' && ratio < 1.4) tip = `Хочешь сильнее успокоиться? Удлини выдох до ${fmt(Math.min(60, inhale * 1.5))} с.`

  return { arousal, comfort, tone, comfortLevel, ...TONES[tone], rate, reasons: reasons.slice(0, 4), tip }
}

/** Шкала на экране: от −60 до +60 помещается всё, чего можно достичь без неприятных ощущений. */
const SCALE = 60
/** Позиция метки на шкале, от 0 до 1. */
export const effectPosition = (arousal: number) => clamp((arousal + SCALE) / (2 * SCALE), 0, 1)
/** Эффект для позиции метки. */
export const arousalAt = (position: number) => clamp(position, 0, 1) * 2 * SCALE - SCALE

interface Candidate { rhythm: Rhythm; arousal: number; comfort: number; cost: number }
let candidates: Candidate[] | null = null

const range = (from: number, to: number, step: number) =>
  Array.from({ length: Math.round((to - from) / step) + 1 }, (_, i) => from + i * step)

/** Все разумные ритмы с готовой оценкой; считается один раз. */
function allCandidates(): Candidate[] {
  if (candidates) return candidates
  candidates = []
  for (const inhale of range(1, 8, 0.5))
    for (const exhale of range(1, 12, 0.5))
      for (const holdFull of range(0, 7, 1))
        for (const holdEmpty of range(0, 4, 1)) {
          const rhythm = { inhale, holdFull, exhale, holdEmpty }
          const { arousal, comfort } = assessRhythm(rhythm)
          // Проще и привычнее: целые секунды, меньше задержек.
          const cost = (holdFull + holdEmpty) * 0.4 + (inhale < 2 ? 3 : 0) + (exhale < 2 ? 3 : 0) + (Number.isInteger(inhale) ? 0 : 0.5) + (Number.isInteger(exhale) ? 0 : 0.5)
          candidates.push({ rhythm, arousal, comfort, cost })
        }
  return candidates
}

/** Ритм, который даёт нужный эффект (−100 расслабляет … +100 бодрит) и при этом как можно комфортнее. */
export function rhythmFor(target: number): Rhythm {
  const goal = clamp(target, -100, 100)
  let best: Candidate | null = null
  let bestScore = Infinity
  for (const c of allCandidates()) {
    const score = Math.abs(c.arousal - goal) * 3 + (100 - c.comfort) * 0.6 + c.cost
    if (score < bestScore) { bestScore = score; best = c }
  }
  return { ...best!.rhythm }
}
