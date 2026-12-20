const FADE_SECONDS = 0.5

/** Склеивает хвост буфера с началом, чтобы повтор не было слышно. */
function seamless(ctx: AudioContext, raw: Float32Array<ArrayBuffer>, seconds: number): AudioBuffer {
  const fade = Math.floor(ctx.sampleRate * FADE_SECONDS)
  const length = Math.floor(ctx.sampleRate * seconds)
  const out = raw.slice(0, length)
  for (let i = 0; i < fade; i++) {
    const t = i / fade
    out[i] = raw[i]! * Math.sqrt(t) + raw[length + i]! * Math.sqrt(1 - t)
  }
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate)
  buffer.copyToChannel(out, 0)
  return buffer
}

const samples = (ctx: AudioContext, seconds: number) =>
  new Float32Array(Math.ceil(ctx.sampleRate * (seconds + FADE_SECONDS)) + 1)

export function whiteNoise(ctx: AudioContext, seconds: number): AudioBuffer {
  const raw = samples(ctx, seconds)
  for (let i = 0; i < raw.length; i++) raw[i] = Math.random() * 2 - 1
  return seamless(ctx, raw, seconds)
}

export function brownNoise(ctx: AudioContext, seconds: number): AudioBuffer {
  const raw = samples(ctx, seconds)
  let last = 0
  for (let i = 0; i < raw.length; i++) {
    last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02
    raw[i] = last * 3.2
  }
  return seamless(ctx, raw, seconds)
}

export function loopSource(ctx: AudioContext, buffer: AudioBuffer, rate = 1, offset = 0) {
  const source = ctx.createBufferSource()
  source.buffer = buffer
  source.loop = true
  source.playbackRate.value = rate
  source.start(0, offset)
  return source
}
