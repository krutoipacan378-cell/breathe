import { useEffect, useRef } from 'react'
import { readPointer } from '../gl/pointer'
import { WELL } from '../gl/shaders'
import { AMBIENT, currentSpot, lightAt, type LightSpot } from '../gl/stage'
import { createGovernor, createSurface } from '../gl/surface'
import { breathSignal } from '../lib/breathSignal'
import { phaseRamp } from '../lib/light'
import { useReducedMotionSetting } from '../lib/motion'
import { settingsStore, type Theme } from '../store/settings'

/** На сколько пикселей частицы отходят от центра на полном вдохе. */
const PUSH = 8
/** Скорость потока частиц к орбу на вдохе, пикселей в секунду на единицу дыхания. */
const STREAM = 150
/** Пыль сдвигается за взглядом, пикселей. */
const PARALLAX = 30
/** Сколько свет летит с экрана на экран, мс. */
const TRAVEL = 1300
/** Дыхание расходится от центра: каждое следующее кольцо отвечает позже, мс. */
const RING_DELAY = 170
/** Насколько каждое кольцо дышит вместе с ядром. */
const RING_BREATH = [0.44, 0.34, 0.27, 0.2, 0.14, 0.09]

export function Background() {
  const { theme } = settingsStore.use()
  const reduced = useReducedMotionSetting()
  usePressGlow()
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10">
      <Well theme={theme} reduced={reduced} />
      {!reduced && <Particles theme={theme} />}
    </div>
  )
}

const smooth = (t: number) => t * t * (3 - 2 * t)
const lerp = (a: number, b: number, t: number) => a + (b - a) * t

/** Колодец света на весь экран. Без WebGL остаётся градиент на CSS. */
function Well({ theme, reduced }: { theme: Theme; reduced: boolean }) {
  const host = useRef<HTMLDivElement>(null)
  const props = useRef({ theme, reduced })
  props.current = { theme, reduced }

  useEffect(() => {
    const root = document.documentElement
    let raf = 0
    const surface = createSurface(host.current!, WELL, () => {
      cancelAnimationFrame(raf)
      delete root.dataset.gl
    })
    if (!surface) return
    root.dataset.gl = ''

    let quality = Math.min(navigator.hardwareConcurrency <= 4 ? 1.25 : 2, window.devicePixelRatio)
    let width = 0
    let height = 0
    const resize = () => {
      width = window.innerWidth
      height = window.innerHeight
      surface.resize(width * quality, height * quality)
    }
    const govern = createGovernor(() => {
      if (quality <= 0.6) return
      quality *= 0.75
      resize()
    })
    resize()

    /** Всё, что плавно меняется при перелёте. */
    const measure = (spot: LightSpot) => {
      const place = spot.place(width, height)
      return place && { ...place, quiet: spot.quiet, shade: spot.shade, soft: spot.soft, rings: spot.rings }
    }
    let spot: LightSpot = currentSpot() ?? AMBIENT
    let shown = measure(spot) ?? measure(AMBIENT)!
    // Первый кадр: свет рождается из точки.
    let from = { ...shown, r: shown.r * 0.04 }
    let changed = performance.now()
    let lost = 0

    let colorKey = ''
    let colors = phaseRamp(spot.mood, spot.kind, props.current.theme).map((c) => [...c])
    let fromColors = colors
    let colorsAt = -1e9
    let colorTime = 1

    let lean = 0
    let dawn = props.current.theme === 'dawn' ? 1 : 0
    let light = 0
    let last = performance.now()
    const history: { at: number; level: number }[] = []
    const levelBefore = (at: number, now: number) => {
      for (let i = history.length - 1; i >= 0; i--) if (history[i]!.at <= at) return history[i]!.level
      return history[0]?.level ?? now
    }
    const flat = new Float32Array(21)
    let drawn = ''

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame)
      const dt = Math.min(0.1, (now - last) / 1000)
      govern(now - last)
      last = now
      const still = props.current.reduced

      // Старый экран уже ушёл, новый ещё не встал: короткую паузу свет ждёт на месте.
      let next = currentSpot()
      if (next) lost = 0
      else {
        lost ||= now
        next = now - lost > 220 ? AMBIENT : spot
      }
      if (next !== spot) {
        spot = next
        from = shown
        changed = now
      }
      const goal = measure(spot)
      if (goal) {
        const e = still ? 1 : smooth(Math.min(1, (now - changed) / TRAVEL))
        shown = {
          x: lerp(from.x, goal.x, e), y: lerp(from.y, goal.y, e), r: lerp(from.r, goal.r, e),
          quiet: lerp(from.quiet, goal.quiet, e), shade: lerp(from.shade, goal.shade, e), soft: lerp(from.soft, goal.soft, e),
          rings: goal.rings.map((ring, i) => lerp(from.rings[i]!, ring, e)),
        }
      }

      const key = `${spot.mood} ${spot.kind} ${props.current.theme}`
      if (key !== colorKey) {
        const phaseOnly = key.split(' ')[0] === colorKey.split(' ')[0] && key.split(' ')[2] === colorKey.split(' ')[2]
        fromColors = colors
        colorsAt = colorKey ? now : -1e9
        colorTime = phaseOnly ? spot.fade * 1000 : 1100
        colorKey = key
      }
      const c = smooth(Math.min(1, (now - colorsAt) / colorTime))
      const target = phaseRamp(spot.mood, spot.kind, props.current.theme)
      colors = target.map((color, i) => color.map((v, j) => lerp(fromColors[i]![j]!, v, c)))

      const breath = spot.breath()
      const level = Math.min(1.1, Math.max(0, (breath.scale - 0.56) / 0.44))
      history.push({ at: now, level })
      while (history.length > 2 && history[1]!.at < now - RING_DELAY * 6) history.shift()

      const ease = (seconds: number) => (still ? 1 : 1 - Math.exp(-dt / seconds))
      lean += (spot.lean - lean) * ease(0.6)
      dawn += ((props.current.theme === 'dawn' ? 1 : 0) - dawn) * ease(0.35)
      light += (breath.light * (0.92 + 0.08 * Math.min(1, level)) - light) * ease(0.25)

      const radii = shown.rings.map((ring, i) => {
        const delayed = i && !still ? levelBefore(now - RING_DELAY * i, level) : level
        return shown.r * ring * (1 - RING_BREATH[i]! * (1 - delayed)) * quality
      })
      const look = still ? { x: 0, y: 0 } : readPointer()
      lightAt.x = shown.x
      lightAt.y = shown.y
      lightAt.r = shown.r

      // Картинка не изменилась — видеокарта отдыхает.
      const signature = [shown.x, shown.y, shown.quiet, shown.shade, shown.soft, lean, dawn, light, look.x, look.y, width, height, quality, c, ...radii]
        .map((n) => n.toFixed(3)).join()
      if (signature === drawn) return
      drawn = signature
      colors.forEach((color, i) => flat.set(color, i * 3))
      const tall = height / width
      surface.draw({
        uRes: [surface.canvas.width, surface.canvas.height],
        uAt: [shown.x * quality, shown.y * quality],
        uLook: [look.x, look.y],
        // Дальние кольца тянутся под форму экрана: круг в центре, овал у краёв.
        uStretch: [Math.min(1.5, Math.max(1, 1 / tall)), Math.min(1.32, Math.max(1, tall * 0.75))],
        uR: radii, uC: flat, uSoft: shown.soft, uDawn: dawn, uQuiet: shown.quiet, uShade: shown.shade,
        uFloor: shown.r * quality, uLight: light, uLean: lean,
      })
    }
    raf = requestAnimationFrame(frame)
    window.addEventListener('resize', resize)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
      surface.destroy()
      delete root.dataset.gl
    }
  }, [])

  return <div ref={host} className="well" />
}

interface Particle { x: number; y: number; vx: number; vy: number; size: number; alpha: number; phase: number; z: number }

function Particles({ theme }: { theme: Theme }) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return
    const styles = getComputedStyle(document.documentElement)
    const color = styles.getPropertyValue('--particle')
    const strength = Number(styles.getPropertyValue('--particle-alpha'))
    const weak = navigator.hardwareConcurrency <= 4
    const count = weak ? 14 : window.innerWidth < 768 ? 26 : 48
    const dpr = Math.min(1.5, window.devicePixelRatio)

    const sprite = document.createElement('canvas')
    sprite.width = sprite.height = 32
    const s = sprite.getContext('2d')!
    const glow = s.createRadialGradient(16, 16, 0, 16, 16, 16)
    glow.addColorStop(0, `rgba(${color},1)`)
    glow.addColorStop(0.3, `rgba(${color},.6)`)
    glow.addColorStop(1, `rgba(${color},0)`)
    s.fillStyle = glow
    s.fillRect(0, 0, 32, 32)

    let w = 0
    let h = 0
    const resize = () => {
      w = window.innerWidth
      h = window.innerHeight
      canvas.width = w * dpr
      canvas.height = h * dpr
    }
    resize()
    const particles: Particle[] = Array.from({ length: count }, () => {
      const angle = Math.random() * Math.PI * 2
      // Глубина: ближние пылинки крупнее, мягче и быстрее уходят в параллакс.
      const z = Math.random() ** 2.2
      const speed = (4 + Math.random() * 6) * (0.7 + z)
      return {
        x: Math.random() * w, y: Math.random() * h,
        vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - 2,
        size: 2 + Math.random() * 3 + z * 9, alpha: (0.35 + Math.random() * 0.65) * (1 - z * 0.55), phase: Math.random() * 6, z,
      }
    })

    let raf = 0
    let last = performance.now()
    let push = 0
    let stream = 0
    let previousLevel = 0
    const draw = (now: number) => {
      raf = requestAnimationFrame(draw)
      if (!breathSignal.active && now - last < 32) return
      const dt = Math.min(0.1, (now - last) / 1000)
      last = now
      push += (breathSignal.level * PUSH - push) * Math.min(1, dt / 1.2)
      // Поток дыхания: на вдохе пыль втягивается в орб, на выдохе разлетается.
      const level = breathSignal.active ? breathSignal.level : 0
      const flow = breathSignal.active ? Math.max(-0.6, Math.min(0.6, (level - previousLevel) / Math.max(dt, 0.001))) : 0
      previousLevel = level
      stream += (flow - stream) * Math.min(1, dt / 0.4)
      const look = readPointer()
      canvas.style.transform = `translate3d(${-look.x * PARALLAX}px, ${-look.y * PARALLAX}px, 0)`
      const cx = lightAt.x
      const cy = lightAt.y
      const core = Math.max(30, lightAt.r * 0.7)
      const lift = breathSignal.active ? 1.35 : 1
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, w, h)
      for (const p of particles) {
        let dx = p.x - cx
        let dy = p.y - cy
        let distance = Math.hypot(dx, dy) || 1
        const pull = -stream * STREAM * (0.4 + distance / Math.max(w, h))
        p.x = (p.x + (p.vx + (dx / distance) * pull) * dt + w + 20) % (w + 20)
        p.y = (p.y + (p.vy + (dy / distance) * pull) * dt + h + 20) % (h + 20)
        if (stream > 0.05 && distance < core) {
          // Дошла до орба: рождается заново у края.
          const angle = Math.random() * Math.PI * 2
          const far = Math.hypot(w, h) * 0.5
          p.x = cx + Math.cos(angle) * far
          p.y = cy + Math.sin(angle) * far
        }
        dx = p.x - cx
        dy = p.y - cy
        distance = Math.hypot(dx, dy) || 1
        const fade = breathSignal.active ? Math.min(1, Math.max(0, (distance - core) / (core * 1.5))) : 1
        ctx.globalAlpha = Math.min(1, strength * lift * p.alpha * fade * (0.7 + 0.3 * Math.sin(now / 2600 + p.phase)))
        ctx.drawImage(
          sprite,
          p.x + (dx / distance) * push * (1 + p.z) - look.x * p.z * 40 - p.size,
          p.y + (dy / distance) * push * (1 + p.z) - look.y * p.z * 40 - p.size,
          p.size * 2, p.size * 2,
        )
      }
    }
    raf = requestAnimationFrame(draw)
    window.addEventListener('resize', resize)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
    }
  }, [theme])

  return <canvas ref={ref} className="absolute inset-0 h-full w-full" />
}

/** Свет под пальцем: карточка вспыхивает там, где её коснулись. */
function usePressGlow() {
  useEffect(() => {
    const down = (event: PointerEvent) => {
      const card = (event.target as Element | null)?.closest<HTMLElement>('.pressable')
      if (!card) return
      const box = card.getBoundingClientRect()
      card.style.setProperty('--px', `${event.clientX - box.left}px`)
      card.style.setProperty('--py', `${event.clientY - box.top}px`)
    }
    document.addEventListener('pointerdown', down, { passive: true })
    return () => document.removeEventListener('pointerdown', down)
  }, [])
}
