import type { PhaseKind, PhaseSpec } from '../engine/types'
import type { Theme } from '../store/settings'

/**
 * Свет приложения: колодец из колец, в центре самое яркое место.
 * Одни и те же палитры рисуют и живой фон (WebGL), и обложки практик (CSS).
 */
export type Mood = 'dusk' | 'relax' | 'sleep' | 'focus' | 'float' | 'energy' | 'custom'

/** От центра к краю: ядро, пять колец, глубина. */
type Ramp = readonly string[]

/** У каждого настроения два света: на вдохе и на выдохе. */
const NIGHT: Record<Mood, readonly [Ramp, Ramp]> = {
  dusk: [
    ['#FFF3E2', '#FFBE74', '#FF7448', '#DB2F3F', '#7E1230', '#35091F', '#12050C'],
    ['#FFE6D6', '#FF9470', '#E8425A', '#981A52', '#4C0F42', '#230A28', '#0E0510'],
  ],
  relax: [
    ['#F4FFF0', '#A9F2CF', '#3CCFB4', '#0F8E96', '#0B4F68', '#082A40', '#050F1C'],
    ['#E2FAFF', '#7FD4F0', '#2E8FD0', '#1A559C', '#123068', '#0B1A3E', '#050B1C'],
  ],
  sleep: [
    ['#F1F0FF', '#B4BCFF', '#6C7BF2', '#3A3FC4', '#221F7C', '#130F45', '#07051C'],
    ['#DCE9FF', '#8FB0F0', '#4468CE', '#25409A', '#152463', '#0C1438', '#050818'],
  ],
  focus: [
    ['#FFFCE8', '#FFE27A', '#FFB52E', '#E27512', '#8F3A0C', '#431808', '#160805'],
    ['#FFF0DC', '#FFC07A', '#F28A3C', '#B8501E', '#6B2612', '#33100A', '#120605'],
  ],
  float: [
    ['#FFFFFF', '#FFE3EE', '#F7B8D4', '#C295DC', '#7C78CC', '#3A3F8C', '#12143A'],
    ['#F6FCFF', '#CFE8FF', '#9CC7F7', '#7AA0E4', '#5570BE', '#2C3C80', '#0F1436'],
  ],
  energy: [
    ['#FFF2EA', '#FFAE8A', '#FF5A3C', '#E3183E', '#8F0B3C', '#42072A', '#160310'],
    ['#FFE4EC', '#FF8DB0', '#F23A78', '#B0145F', '#640B48', '#2E0729', '#110312'],
  ],
  custom: [
    ['#FFFBEF', '#F3E3B0', '#C9D08A', '#6FA07A', '#2F6458', '#153338', '#081318'],
    ['#F0FBF6', '#BFE3D0', '#7DB7AE', '#3F8088', '#234E62', '#122A3C', '#070F18'],
  ],
}

type Rgb = [number, number, number]
const parse = (hex: string): Rgb => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255) as Rgb
const linear = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
const gamma = (c: number) => Math.min(1, Math.max(0, c <= 0.0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - 0.055))

function toLab(rgb: Rgb): Rgb {
  const [r, g, b] = rgb.map(linear) as Rgb
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b)
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b)
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b)
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ]
}

function fromLab([L, a, b]: Rgb): Rgb {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3
  return [
    gamma(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s),
    gamma(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s),
    gamma(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s),
  ]
}

/** Рассвет: те же оттенки, но дневной свет. Кольца становятся бледной акварелью. */
const DAWN_L = [1, 0.955, 0.91, 0.885, 0.88, 0.905, 0.94]
const DAWN_C = [0, 0.05, 0.085, 0.092, 0.075, 0.045, 0.022]
function toDawn(hex: string, i: number): Rgb {
  const [, a, b] = toLab(parse(hex))
  const chroma = Math.hypot(a, b) || 1
  const k = Math.min(DAWN_C[i]!, chroma * 0.75) / chroma
  return fromLab([DAWN_L[i]!, a * k, b * k])
}

const cache = new Map<string, Rgb[]>()
/** Семь цветов колодца, числами от 0 до 1. */
export function ramp(mood: Mood, breath: 0 | 1, theme: Theme): Rgb[] {
  const key = `${mood}${breath}${theme}`
  let colors = cache.get(key)
  if (!colors) {
    colors = NIGHT[mood][breath].map((hex, i) => (theme === 'dawn' ? toDawn(hex, i) : parse(hex)))
    cache.set(key, colors)
  }
  return colors
}

const mix = (a: Rgb, b: Rgb, t: number): Rgb => {
  const [x, y] = [toLab(a), toLab(b)]
  return fromLab([0, 1, 2].map((i) => x[i]! + (y[i]! - x[i]!) * t) as Rgb)
}
export const toCss = (rgb: Rgb) => `rgb(${rgb.map((c) => Math.round(c * 255)).join(' ')})`

/** Цвет на любом расстоянии от центра: 0 — ядро, 1 — глубина. */
function sample(colors: Rgb[], t: number): Rgb {
  const at = Math.min(0.9999, Math.max(0, t)) * (colors.length - 1)
  const i = Math.floor(at)
  return mix(colors[i]!, colors[i + 1]!, at - i)
}

const phases = new Map<string, Rgb[]>()
/**
 * Цвета колодца в каждой фазе. На полных лёгких свет подступает к краям,
 * на пустых уходит в глубину: фазу видно даже боковым зрением.
 */
export function phaseRamp(mood: Mood, kind: PhaseKind, theme: Theme): Rgb[] {
  const key = `${mood}${kind}${theme}`
  let colors = phases.get(key)
  if (!colors) {
    const base = ramp(mood, kind === 'inhale' || kind === 'holdFull' ? 0 : 1, theme)
    const shift = kind === 'holdFull' ? -0.35 : kind === 'holdEmpty' ? 0.5 : 0
    colors = base.map((color, i) => (shift && i ? sample(base, Math.max(0.05, (i + shift * (i < 6 ? 1 : 0)) / 6)) : color))
    phases.set(key, colors)
  }
  return colors
}

interface CoverRing { width: number; color: Rgb; flat?: boolean }

/** Кольца с чёткой кромкой: внутри каждого свет слабеет от центра к краю. */
function gradient(core: { size: number; color: Rgb; edge: Rgb }, rings: CoverRing[], at: string): string {
  // --b дышит при наведении: обложка раскрывается, как на вдохе.
  const stop = (color: Rgb, r: number) => `${toCss(color)} calc(${r.toFixed(2)}% * var(--b, 1))`
  const stops = [stop(core.color, 0), stop(mix(core.color, core.edge, 0.32), core.size)]
  let r = core.size
  rings.forEach(({ width, color, flat }, i) => {
    const inner = flat ? color : i ? rings[i - 1]!.color : core.color
    const outer = flat ? color : (rings[i + 1]?.color ?? color)
    stops.push(stop(mix(color, inner, 0.34), r + 0.5))
    r += width
    stops.push(stop(mix(color, outer, 0.3), r))
  })
  return `radial-gradient(circle closest-side at ${at}, ${stops.join(', ')})`
}

/**
 * Обложка практики. Толщина колец — секунды фаз, поэтому 4-7-8 и «квадрат» видно с первого взгляда:
 * вдох и выдох светят каждый своим светом, задержка между ними.
 */
export function practiceCover(mood: Mood, phases: PhaseSpec[], theme: Theme, at = 'var(--at, 50% 37%)', reach = 280): string {
  const inhale = ramp(mood, 0, theme)
  const exhale = ramp(mood, 1, theme)
  const core = 30
  const rings: CoverRing[] = []
  let r = core
  for (let i = 0; r < reach && i < 60; i++) {
    const phase = phases[i % phases.length]!
    const width = Math.max(4.5, phase.seconds * 4)
    const t = 0.1 + 0.9 * ((r + width / 2 - core) / (reach - core)) ** 0.72
    const a = sample(inhale, t)
    const b = sample(exhale, t)
    const hold = phase.kind === 'holdFull' || phase.kind === 'holdEmpty'
    rings.push({ width, color: phase.kind === 'inhale' ? a : phase.kind === 'exhale' ? sample(exhale, t + 0.08) : hold ? mix(a, b, 0.5) : a })
    r += width
  }
  return gradient({ size: core, color: inhale[0]!, edge: inhale[1]! }, rings, at)
}

/** Обложка курса: каждый день — кольцо, пройденные горят. */
export function courseCover(mood: Mood, days: number, done: number[], theme: Theme, at = '78% 26%'): string {
  const colors = ramp(mood, 0, theme)
  const dim = ramp(mood, 1, theme)
  const width = 150 / days
  const gap = Math.min(4, width * 0.2)
  const rings = Array.from({ length: days }, (_, i): CoverRing[] => {
    const t = 0.16 + (0.62 * i) / days
    // Между днями щель: видно, сколько их и сколько уже пройдено.
    return [{ width: gap, color: colors[6]!, flat: true }, { width: width - gap, flat: true, color: done.includes(i) ? sample(colors, 0.14 + (0.34 * i) / days) : sample(dim, 0.56 + t * 0.34) }]
  }).flat()
  const lit = done.length > 0
  return gradient(
    { size: 26, color: lit ? colors[0]! : sample(colors, 0.12), edge: colors[1]! },
    [...rings, { width: 200, color: colors[6]! }], at,
  )
}

/** Во сколько раз каждое кольцо живого колодца шире ядра. */
export const RINGS = [1, 1.46, 2.06, 2.86, 3.9, 5.3]
/** То же, но толщина колец повторяет ритм практики. */
export function ringsOf(phases: PhaseSpec[]): number[] {
  const widths = Array.from({ length: 5 }, (_, i) => Math.max(0.6, phases[i % phases.length]!.seconds))
  const total = widths.reduce((a, b) => a + b, 0)
  let r = 1
  // Дальние кольца чуть шире: так виднее глубина.
  const grown = widths.map((w, i) => (w / total) * (0.62 + 0.19 * i))
  const k = 4.3 / grown.reduce((a, b) => a + b, 0)
  return [1, ...grown.map((w) => (r += Math.max(0.2, w * k)))]
}

export const isMood = (value: string | undefined): value is Mood => value !== undefined && value in NIGHT
