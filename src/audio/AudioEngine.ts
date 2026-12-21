import { levelAt } from '../engine/easing'
import type { Step } from '../engine/types'
import type { SoundId, SoundSetting } from '../store/settings'
import { brownNoise, loopSource, whiteNoise } from './noise'

const ROOT_HZ = 146.83 // ре малой октавы
const RANGE_SEMITONES = 7 // на полном вдохе тон выше на квинту
const FADE = 1.8

const toneHz = (level: number) => ROOT_HZ * 2 ** ((level * RANGE_SEMITONES) / 12)

/** Громкость тона в середине фазы: выдох тише вдоха, задержка почти неслышна. */
const PEAK = { inhale: 0.34, exhale: 0.28, holdFull: 0.1, holdEmpty: 0.045 } as const

/** Отменяет автоматизацию после момента `at` и держит значение, которое будет в этот момент. */
function freeze(param: AudioParam, at: number, now: number) {
  if (typeof param.cancelAndHoldAtTime === 'function') {
    param.cancelAndHoldAtTime(at)
  } else if (at - now > 0.03) {
    // Firefox: прошлый шаг сам приходит к нужному значению ровно к `at`, его точку сохраняем.
    param.cancelScheduledValues(at + 0.002)
  } else {
    const value = param.value
    param.cancelScheduledValues(at)
    param.setValueAtTime(value, at)
  }
}

interface Graph {
  ctx: AudioContext
  buses: Record<SoundId, GainNode>
  /** Общий затвор: открыт только во время сессии или прослушивания. */
  gate: GainNode
  /** Затухание к концу вечерней практики. */
  dim: GainNode
  toneOscillators: { osc: OscillatorNode; ratio: number }[]
  toneGain: GainNode
  hiss: AudioBuffer
}

class AudioEngine {
  private graph: Graph | null = null
  private levels: Record<SoundId, number> = { tone: 0, brown: 0, ocean: 0, drone: 0, pad: 0 }
  private closing: ReturnType<typeof setTimeout> | undefined
  private bursts = new Set<AudioScheduledSourceNode>()

  /** Вызывать из обработчика касания: браузер разрешает звук только так. */
  unlock() {
    if (!this.graph && typeof AudioContext !== 'undefined') this.graph = this.build()
    clearTimeout(this.closing)
    void this.graph?.ctx.resume().catch(() => undefined)
  }

  setSounds(sounds: Record<SoundId, SoundSetting>) {
    for (const id of Object.keys(sounds) as SoundId[]) {
      const { on, volume } = sounds[id]
      // Квадрат: ползунок ощущается ровным на слух.
      this.levels[id] = on ? volume ** 2 : 0
    }
    if (!this.graph) return
    const { ctx, buses } = this.graph
    for (const id of Object.keys(buses) as SoundId[]) {
      buses[id].gain.setTargetAtTime(this.levels[id], ctx.currentTime, 0.12)
    }
  }

  open() {
    if (!this.graph) return
    clearTimeout(this.closing)
    const { gate, ctx } = this.graph
    freeze(gate.gain, ctx.currentTime, ctx.currentTime)
    gate.gain.linearRampToValueAtTime(1, ctx.currentTime + FADE)
  }

  /** 1 = обычная громкость, меньше = тише. Меняется плавно. */
  setDim(value: number) {
    if (!this.graph) return
    const { dim, ctx } = this.graph
    dim.gain.setTargetAtTime(value, ctx.currentTime, 0.8)
  }

  close() {
    if (!this.graph) return
    this.silenceTone()
    const { gate, ctx } = this.graph
    freeze(gate.gain, ctx.currentTime, ctx.currentTime)
    gate.gain.linearRampToValueAtTime(0, ctx.currentTime + FADE)
    clearTimeout(this.closing)
    // Останавливаем контекст, чтобы не тратить батарею вне сессии.
    this.closing = setTimeout(() => void ctx.suspend(), FADE * 1000 + 200)
  }

  /**
   * Ставит тон шага в расписание аудиочасов.
   * @param delay через сколько секунд начнётся шаг (0 = сейчас)
   * @param skip сколько секунд шага уже прошло (после паузы)
   */
  scheduleStep(step: Step, delay: number, skip = 0) {
    if (!this.graph) return
    const { ctx, toneGain, toneOscillators } = this.graph
    const latency = ctx.outputLatency || ctx.baseLatency || 0
    const at = Math.max(ctx.currentTime + 0.005, ctx.currentTime + delay - latency)

    if (step.rapid) {
      this.silenceTone(at)
      if (step.kind === 'exhale' && skip === 0) this.puff(at)
      return
    }

    const length = step.seconds - skip
    if (length <= 0) return
    const peak = PEAK[step.kind]
    const hold = step.kind === 'holdFull' || step.kind === 'holdEmpty'
    const points = hold ? 2 : Math.max(8, Math.min(48, Math.round(length * 6)))

    for (const { osc, ratio } of toneOscillators) {
      freeze(osc.frequency, at, ctx.currentTime)
      osc.frequency.linearRampToValueAtTime(
        toneHz(levelAt(step.from, step.to, skip / step.seconds)) * ratio,
        at + 0.04,
      )
      for (let i = 1; i <= points; i++) {
        const t = (length * i) / points
        const level = levelAt(step.from, step.to, (skip + t) / step.seconds)
        osc.frequency.linearRampToValueAtTime(toneHz(level) * ratio, at + Math.max(0.05, t))
      }
    }

    const gain = toneGain.gain
    const attack = Math.min(1.2, length * 0.35)
    freeze(gain, at, ctx.currentTime)
    gain.linearRampToValueAtTime(peak, at + attack)
    if (step.open) {
      // Долгая тишина: тон медленно растворяется.
      gain.linearRampToValueAtTime(0.012, at + 12)
    } else if (hold) {
      gain.linearRampToValueAtTime(peak, at + length)
    } else {
      gain.linearRampToValueAtTime(peak, at + length * 0.6)
      gain.linearRampToValueAtTime(peak * 0.4, at + length)
    }
  }

  silenceTone(at?: number) {
    if (!this.graph) return
    const { ctx, toneGain, toneOscillators } = this.graph
    const when = at ?? ctx.currentTime
    for (const { osc } of toneOscillators) freeze(osc.frequency, when, ctx.currentTime)
    freeze(toneGain.gain, when, ctx.currentTime)
    toneGain.gain.linearRampToValueAtTime(0, when + 0.35)
    if (at === undefined) {
      this.bursts.forEach((node) => node.stop())
      this.bursts.clear()
    }
  }

  /** Мягкий колокольчик: начало раунда и конец сессии. */
  chime(semitones = 0) {
    if (!this.graph) return
    const { ctx, buses } = this.graph
    const now = ctx.currentTime
    const base = 440 * 2 ** (semitones / 12)
    ;[1, 2.01, 3.02].forEach((ratio, i) => {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.frequency.value = base * ratio
      gain.gain.setValueAtTime(0, now)
      gain.gain.linearRampToValueAtTime(0.16 / (i * 2 + 1), now + 0.03)
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 3.2 / (i + 1))
      osc.connect(gain).connect(buses.tone)
      osc.start(now)
      osc.stop(now + 3.4)
    })
  }

  /** Короткий шумовой выдох для капалабхати. */
  private puff(at: number) {
    const { ctx, buses, hiss } = this.graph!
    const source = ctx.createBufferSource()
    source.buffer = hiss
    const filter = ctx.createBiquadFilter()
    filter.type = 'bandpass'
    filter.frequency.setValueAtTime(1100, at)
    filter.frequency.exponentialRampToValueAtTime(480, at + 0.3)
    filter.Q.value = 0.8
    const gain = ctx.createGain()
    gain.gain.setValueAtTime(0, at)
    gain.gain.linearRampToValueAtTime(0.3, at + 0.04)
    gain.gain.exponentialRampToValueAtTime(0.001, at + 0.34)
    source.connect(filter).connect(gain).connect(buses.tone)
    source.start(at, Math.random())
    source.stop(at + 0.4)
    this.bursts.add(source)
    source.onended = () => this.bursts.delete(source)
  }

  private build(): Graph {
    const ctx = new AudioContext({ latencyHint: 'interactive' })
    const limiter = ctx.createDynamicsCompressor()
    limiter.threshold.value = -12
    limiter.ratio.value = 6
    limiter.connect(ctx.destination)

    const gate = ctx.createGain()
    gate.gain.value = 0
    const dim = ctx.createGain()
    gate.connect(dim).connect(limiter)

    const bus = (id: SoundId) => {
      const node = ctx.createGain()
      node.gain.value = this.levels[id]
      node.connect(gate)
      return node
    }
    const buses = { tone: bus('tone'), brown: bus('brown'), ocean: bus('ocean'), drone: bus('drone'), pad: bus('pad') }

    const toneGain = ctx.createGain()
    toneGain.gain.value = 0
    const warmth = ctx.createBiquadFilter()
    warmth.type = 'lowpass'
    warmth.frequency.value = 900
    toneGain.connect(warmth).connect(buses.tone)
    const toneOscillators = [
      { ratio: 1, gain: 0.6 },
      { ratio: 1.003, gain: 0.35 },
      { ratio: 1.5, gain: 0.16 },
      { ratio: 2, gain: 0.12 },
    ].map(({ ratio, gain }) => {
      const osc = ctx.createOscillator()
      osc.frequency.value = toneHz(0) * ratio
      const mix = ctx.createGain()
      mix.gain.value = gain
      osc.connect(mix).connect(toneGain)
      osc.start()
      return { osc, ratio }
    })

    const brown = brownNoise(ctx, 9)
    loopSource(ctx, brown).connect(buses.brown)
    this.buildOcean(ctx, brown, buses.ocean)
    this.buildDrone(ctx, buses.drone)
    this.buildPad(ctx, buses.pad)

    return { ctx, buses, gate, dim, toneOscillators, toneGain, hiss: whiteNoise(ctx, 2) }
  }

  /** Две волны разной длины накатывают поверх глухого гула. */
  private buildOcean(ctx: AudioContext, brown: AudioBuffer, out: GainNode) {
    const rumble = ctx.createGain()
    rumble.gain.value = 0.45
    loopSource(ctx, brown, 0.8).connect(rumble).connect(out)

    const white = whiteNoise(ctx, 7)
    ;[
      { period: 11, frequency: 620, gain: 0.1 },
      { period: 17, frequency: 1150, gain: 0.05 },
    ].forEach(({ period, frequency, gain }, i) => {
      const filter = ctx.createBiquadFilter()
      filter.type = 'lowpass'
      filter.frequency.value = frequency
      const wave = ctx.createGain()
      wave.gain.value = gain
      const swell = ctx.createOscillator()
      swell.frequency.value = 1 / period
      const depth = ctx.createGain()
      depth.gain.value = gain * 0.85
      swell.connect(depth).connect(wave.gain)
      const sweep = ctx.createGain()
      sweep.gain.value = frequency * 0.4
      swell.connect(sweep).connect(filter.frequency)
      swell.start()
      loopSource(ctx, white, 1, i * 2).connect(filter).connect(wave).connect(out)
    })
  }

  /** Ватное облако: широкий аккорд, голоса медленно всплывают и тают, эхо размывает края. */
  private buildPad(ctx: AudioContext, out: GainNode) {
    const filter = ctx.createBiquadFilter()
    filter.type = 'lowpass'
    filter.frequency.value = 620
    const echo = ctx.createDelay(2)
    echo.delayTime.value = 0.73
    const feedback = ctx.createGain()
    feedback.gain.value = 0.55
    const wet = ctx.createGain()
    wet.gain.value = 0.5
    filter.connect(out)
    filter.connect(echo).connect(feedback).connect(echo)
    echo.connect(wet).connect(out)

    // ре, ля, ре, ми, ля: созвучно тону дыхания на любой его высоте
    ;[146.83, 220, 293.66, 329.63, 440].forEach((hz, i) => {
      const voice = ctx.createGain()
      const level = 0.13 / (1 + i * 0.35)
      voice.gain.value = level
      const swell = ctx.createOscillator()
      swell.frequency.value = 1 / (13 + i * 4.7)
      const depth = ctx.createGain()
      depth.gain.value = level * 0.8
      swell.connect(depth).connect(voice.gain)
      swell.start()
      for (const detune of [-7, 6]) {
        const osc = ctx.createOscillator()
        osc.type = 'triangle'
        osc.frequency.value = hz
        osc.detune.value = detune
        osc.connect(voice)
        osc.start()
      }
      voice.connect(filter)
    })
  }

  private buildDrone(ctx: AudioContext, out: GainNode) {
    const filter = ctx.createBiquadFilter()
    filter.type = 'lowpass'
    filter.frequency.value = 260
    filter.connect(out)
    ;[
      { hz: 73.42, type: 'triangle' as const, gain: 0.4, drift: 0.05 },
      { hz: 73.9, type: 'triangle' as const, gain: 0.3, drift: 0.037 },
      { hz: 110, type: 'sine' as const, gain: 0.26, drift: 0.061 },
      { hz: 146.9, type: 'sawtooth' as const, gain: 0.07, drift: 0.043 },
    ].forEach(({ hz, type, gain, drift }) => {
      const osc = ctx.createOscillator()
      osc.type = type
      osc.frequency.value = hz
      const voice = ctx.createGain()
      voice.gain.value = gain
      const lfo = ctx.createOscillator()
      lfo.frequency.value = drift
      const depth = ctx.createGain()
      depth.gain.value = gain * 0.4
      lfo.connect(depth).connect(voice.gain)
      osc.connect(voice).connect(filter)
      osc.start()
      lfo.start()
    })
  }
}

export const audio = new AudioEngine()
