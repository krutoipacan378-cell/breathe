import { memo, useEffect, useRef, type Ref } from 'react'
import type { Nostril, PhaseKind } from '../engine/types'
import { AMBIENT, placeLight, type LightSpot } from '../gl/stage'
import { RINGS, ramp, toCss, type Mood } from '../lib/light'
import { settingsStore } from '../store/settings'

const LEAN = { left: -1, right: 1 }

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
  mood?: Mood
  /** Радиусы колец относительно ядра: см. ringsOf. */
  rings?: number[]
  quiet?: number
  shade?: number
}

/**
 * Орб — ядро общего колодца света. Сам он ничего не рисует: отмечает место и размер,
 * а свет вокруг рисует фон. Без WebGL виден простой орб на CSS.
 */
export const Orb = memo(function Orb({
  kind, fade = 0.9, nostril, scaleRef, mood = 'dusk', rings = RINGS, quiet = 0, shade = 0,
}: Props) {
  const box = useRef<HTMLDivElement>(null)
  const [core, , mid, glow] = ramp(mood, 0, settingsStore.use().theme)
  const spot = useRef<LightSpot>({ ...AMBIENT })
  // Фон читает эти значения каждый кадр, поэтому хватает обычного объекта.
  Object.assign(spot.current, {
    kind, fade, mood, rings, quiet, shade, lean: nostril ? LEAN[nostril] : 0, soft: mood === 'float' ? 1 : 0,
  })

  useEffect(() => {
    const el = box.current!
    const scaler = el.firstElementChild as HTMLElement
    spot.current.place = () => {
      const { left, top, width, height } = el.getBoundingClientRect()
      return width ? { x: left + width / 2, y: top + height / 2, r: width / 2 } : null
    }
    spot.current.breath = () => ({
      scale: parseFloat(scaler.style.transform.slice(6)) || 1,
      light: scaler.style.opacity ? Number(scaler.style.opacity) : 1,
    })
    return placeLight(spot.current)
  }, [])

  return (
    <div ref={box} aria-hidden className="orb" style={{ '--fade': `${fade}s`, '--core': toCss(core!), '--mid': toCss(mid!), '--glow': toCss(glow!) } as React.CSSProperties}>
      <div ref={scaleRef} className="orb-scale" style={{ transform: `scale(${orbScale(0)})` }}>
        <div data-phase={kind} className="orb-body" />
      </div>
    </div>
  )
})

/** Экран без орба: свет стоит за верхним краем, в цвете раздела. */
export function Ambient({ mood = 'dusk', quiet = AMBIENT.quiet }: { mood?: Mood; quiet?: number }) {
  const spot = useRef<LightSpot>({ ...AMBIENT })
  // Облачные цвета светлее остальных: под текстом их гасим сильнее.
  Object.assign(spot.current, { mood, quiet: mood === 'float' ? quiet + 0.55 : quiet, soft: mood === 'float' ? 0.6 : 0 })
  useEffect(() => placeLight(spot.current), [])
  return null
}
