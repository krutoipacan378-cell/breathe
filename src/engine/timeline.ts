import type { Practice } from '../data/types'
import type { Block, PhaseKind, PhaseSpec, Step, Timeline } from './types'

export const PHASE_LABEL: Record<PhaseKind, string> = {
  inhale: 'Вдох',
  holdFull: 'Задержка',
  exhale: 'Выдох',
  holdEmpty: 'Задержка',
}

const targetLevel = (phase: PhaseSpec, from: number) =>
  phase.to ?? (phase.kind === 'inhale' ? 1 : phase.kind === 'exhale' ? 0 : from)

const sum = (phases: PhaseSpec[]) => phases.reduce((acc, p) => acc + p.seconds, 0)

const repeats = (block: Block, amount: number) =>
  block.repeat === 'amount' ? amount : (block.repeat ?? 1)

export const loopSeconds = (blocks: Block[], amount: number) =>
  blocks.reduce((acc, b) => acc + sum(b.phases) * repeats(b, amount), 0)

/** Сколько раз повторить программу при выбранном объёме. */
export function loopCount(practice: Practice, amount: number): number {
  const { plan, program } = practice
  if (plan.type === 'minutes') {
    // При замедлении средний цикл длиннее первого.
    const average = (1 + (practice.slowdown ?? 1)) / 2
    return Math.max(1, Math.round((amount * 60) / (loopSeconds(program, amount) * average)))
  }
  return plan.type === 'breaths' ? plan.rounds : amount
}

export function estimateSeconds(practice: Practice, amount: number): number {
  return practice.slowdown
    ? buildTimeline(practice, amount).nominalSeconds
    : loopSeconds(practice.program, amount) * loopCount(practice, amount)
}

/** Плавно растягивает фазу от первого цикла к последнему, с шагом в полсекунды. */
function stretch(phases: PhaseSpec[], slowdown: number, round: number, rounds: number): PhaseSpec[] {
  const factor = 1 + (slowdown - 1) * (rounds > 1 ? (round - 1) / (rounds - 1) : 0)
  return phases.map((p) => ({ ...p, seconds: Math.round(p.seconds * factor * 2) / 2 }))
}

/** Разворачивает программу практики в плоский список шагов. */
export function buildTimeline(practice: Practice, amount: number): Timeline {
  const rounds = loopCount(practice, amount)
  const steps: Step[] = []
  let level = 0
  let nominal = 0

  for (let round = 1; round <= rounds; round++) {
    for (const block of practice.program) {
      const total = repeats(block, amount)
      const phases = practice.slowdown ? stretch(block.phases, practice.slowdown, round, rounds) : block.phases
      const passLength = sum(phases)
      for (let pass = 0; pass < total; pass++) {
        let offset = 0
        phases.forEach((phase, i) => {
          const to = targetLevel(phase, level)
          steps.push({
            index: steps.length,
            kind: phase.kind,
            seconds: phase.seconds,
            from: level,
            to,
            label: (block.rapid && block.label) || phase.label || PHASE_LABEL[phase.kind],
            cue: phase.cue,
            nostril: phase.nostril,
            open: phase.open ?? false,
            rapid: block.rapid ?? false,
            count: block.counted ? { current: pass + 1, total } : undefined,
            round,
            rounds,
            ringOffset: block.counted ? pass * passLength + offset : offset,
            ringLength: block.counted ? passLength * total : passLength,
            nominalStart: nominal,
            blockStart: pass === 0 && i === 0,
          })
          level = to
          offset += phase.seconds
          nominal += phase.seconds
        })
      }
    }
  }
  return { steps, nominalSeconds: nominal, rounds }
}
