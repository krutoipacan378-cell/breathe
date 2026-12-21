import { memo, useEffect, useRef, useState, type Ref } from 'react'
import type { Nostril, PhaseKind } from '../engine/types'
import { readPointer } from '../gl/pointer'
import { CLOUD, ORB_EXTENT, SPHERE } from '../gl/shaders'
import { createGovernor, createSurface, tokenColor } from '../gl/surface'
import { useReducedMotionSetting } from '../lib/motion'

const KINDS: PhaseKind[] = ['inhale', 'holdFull', 'exhale', 'holdEmpty']
const TOKENS: Record<PhaseKind, string> = { inhale: 'inhale', holdFull: 'hold-full', exhale: 'exhale', holdEmpty: 'hold-empty' }
const LEAN = { left: { shift: '-18%', core: '34%', x: -1 }, right: { shift: '18%', core: '66%', x: 1 } }
const CENTER = { shift: '0%', core: '50%', x: 0 }
/** Ткань внутри движется медленно, ей хватает 30 кадров. Размер орба меняется на полной частоте. */
const FRAME = 31

export type OrbVariant = 'sphere' | 'cloud'

export const orbScale = (level: number) => 0.56 + 0.44 * level

/** Мягкая волна на задержке: целое число волн, чтобы не было рывка на стыке. */
export function holdPulse(kind: PhaseKind, elapsed: number, seconds: number, open: boolean): number {
  if (kind !== 'holdFull' && kind !== 'holdEmpty') return 1
  const period = open ? 5 : seconds / Math.max(1, Math.round(seconds / 4))
  const amplitude = kind === 'holdFull' ? 0.018 : 0.03
  return 1 + amplitude * (0.5 - 0.5 * Math.cos((2 * Math.PI * elapsed) / period))
}

interface Props {
  kind: PhaseKind
  /** Длительность смены цвета, секунды. */
  fade?: number
  nostril?: Nostril
  /** Контейнер, размер которого меняет движок сессии. */
  scaleRef?: Ref<HTMLDivElement>
  /** 'cloud' превращает сферу в облако ваты. */
  variant?: OrbVariant
}

export const Orb = memo(function Orb({ kind, fade = 0.9, nostril, scaleRef, variant = 'sphere' }: Props) {
  const lean = nostril ? LEAN[nostril] : CENTER
  // Смена фазы расходится от орба мягкой волной света (видна только в сессии).
  const [wave, setWave] = useState({ kind, count: 0 })
  if (wave.kind !== kind) setWave({ kind, count: wave.count + 1 })
  return (
    <div aria-hidden className="orb" data-variant={variant} style={{ '--fade': `${fade}s` } as React.CSSProperties}>
      {/* Корона одна на орб и не масштабируется с дыханием: дешевле и спокойнее. */}
      <div data-phase={kind} className="orb-corona is-back" />
      <div data-phase={kind} className="orb-corona" />
      <div ref={scaleRef} className="orb-scale" style={{ transform: `scale(${orbScale(0)})` }}>
        {KINDS.map((k) => (
          <div key={k} data-phase={k} data-on={k === kind} className="orb-layer">
            <div className="orb-halo" />
            {/* Запасной орб на CSS: виден, только если нет WebGL. */}
            <div className="orb-body" style={{ '--cx': lean.core } as React.CSSProperties}>
              <div className="orb-lean" style={{ transform: `translateX(${lean.shift})` }}>
                <div className="orb-light" />
              </div>
            </div>
            <div className="orb-rim" />
          </div>
        ))}
        <div data-phase={kind} className="orb-chroma" />
        {wave.count > 0 && <span key={wave.count} aria-hidden data-phase={kind} className="orb-ripple" />}
        <Matter key={variant} kind={kind} fade={fade} lean={lean.x} variant={variant} />
      </div>
    </div>
  )
})

type Palette = number[][]

/** Живая поверхность орба. Холст лежит внутри масштабируемого слоя и сам размер не считает. */
function Matter({ kind, fade, lean, variant }: { kind: PhaseKind; fade: number; lean: number; variant: OrbVariant }) {
  const host = useRef<HTMLDivElement>(null)
  const props = useRef({ kind, fade, lean })
  const repaint = useRef<() => void>(undefined)
  const reduced = useReducedMotionSetting()

  useEffect(() => {
    props.current = { kind, fade, lean }
    repaint.current?.()
  }, [kind, fade, lean])

  useEffect(() => {
    const box = host.current!
    const root = document.documentElement
    const orb = box.closest<HTMLElement>('.orb')!
    const scaler = box.parentElement!
    const surface = createSurface(box, variant === 'cloud' ? CLOUD : SPHERE, () => delete orb.dataset.gl)
    if (!surface) return
    orb.dataset.gl = ''

    const dawn = () => (root.dataset.theme === 'dawn' ? 1 : 0)
    const readPalettes = () => {
      const styles = getComputedStyle(root)
      const palette = (k: PhaseKind): Palette =>
        ['core', 'mid', 'glow'].map((part) => tokenColor(styles, `--orb-${TOKENS[k]}-${part}`))
      return { inhale: palette('inhale'), holdFull: palette('holdFull'), exhale: palette('exhale'), holdEmpty: palette('holdEmpty') }
    }
    let palettes = readPalettes()

    let quality = variant === 'cloud' ? 0.8 : Math.min(1.5, window.devicePixelRatio)
    const resize = () => {
      const size = Math.min(900, orb.clientWidth * ORB_EXTENT * quality)
      surface.resize(size, size)
    }
    const govern = createGovernor(() => {
      if (quality <= 0.5) return
      quality *= 0.75
      resize()
    })

    let shown = props.current.kind
    let current = palettes[shown]
    let from = current
    let changed = -1e9
    let tilt = props.current.lean
    let visible = true
    const begin = performance.now() - 24_000

    const draw = (now: number) => {
      const next = props.current
      if (next.kind !== shown) {
        shown = next.kind
        from = current
        changed = now
      }
      const p = reduced ? 1 : Math.min(1, (now - changed) / (next.fade * 1000))
      const e = p * p * (3 - 2 * p)
      current = palettes[shown].map((color, i) => color.map((c, j) => from[i]![j]! + (c - from[i]![j]!) * e))
      tilt += (next.lean - tilt) * (reduced ? 1 : 0.035)
      const look = readPointer()
      const scale = parseFloat(scaler.style.transform.slice(6)) || 1
      surface.draw({
        uT: reduced ? 24 : (now - begin) / 1000,
        uCore: current[0]!, uMid: current[1]!, uGlow: current[2]!,
        uLean: tilt, uDawn: dawn(), uPoint: reduced ? [0, 0] : [look.x, look.y],
        uLevel: Math.min(1, Math.max(0, (scale - 0.56) / 0.44)),
        uPixel: (2 * ORB_EXTENT) / surface.canvas.width,
      })
    }
    const still = () => draw(performance.now())

    let raf = 0
    let last = 0
    let previous = performance.now()
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop)
      govern(now - previous)
      previous = now
      if (!visible || now - last < FRAME) return
      last = now
      draw(now)
    }

    resize()
    still()
    if (reduced) repaint.current = still
    else raf = requestAnimationFrame(loop)

    const sizes = new ResizeObserver(() => { resize(); still() })
    sizes.observe(orb)
    const view = new IntersectionObserver(([entry]) => { visible = entry!.isIntersecting })
    view.observe(box)
    const theme = new MutationObserver(() => { palettes = readPalettes(); changed = -1e9; still() })
    theme.observe(root, { attributeFilter: ['data-theme'] })
    return () => {
      cancelAnimationFrame(raf)
      repaint.current = undefined
      sizes.disconnect()
      view.disconnect()
      theme.disconnect()
      surface.destroy()
      delete orb.dataset.gl
    }
  }, [reduced, variant])

  return <div ref={host} className="orb-matter" />
}
