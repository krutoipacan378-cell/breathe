import { useEffect, useRef } from 'react'
import { SKY } from '../gl/shaders'
import { createGovernor, createSurface, tokenColor } from '../gl/surface'
import { readPointer } from '../gl/pointer'
import { breathSignal } from '../lib/breathSignal'
import { dayPart } from '../lib/dates'
import { useReducedMotionSetting } from '../lib/motion'
import { settingsStore, type Theme } from '../store/settings'

const THEMES: Theme[] = ['night', 'dawn']
/** На сколько пикселей частицы отходят от центра на полном вдохе. */
const PUSH = 8
/** Скорость потока частиц к орбу на вдохе, пикселей в секунду на единицу дыхания. */
const STREAM = 150
/** Небо и частицы сдвигаются за взглядом: дальнее меньше, ближнее больше. */
const PARALLAX = { sky: 14, dust: 30 }
/** Первый вдох неба при открытии приложения, мс. */
const INTRO = 1900
/** Небо в разное время суток: тёплое утро, розовый вечер, глубокая ночь. */
const DAY_TINT = { morning: ['--day-morning', 0.3], day: ['', 0], evening: ['--day-evening', 0.3], night: ['--day-night', 0.38] } as const

export function Background() {
  const { theme } = settingsStore.use()
  const reduced = useReducedMotionSetting()
  usePressGlow()
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10">
      {THEMES.map((id) => (
        <div key={id} data-theme={id} data-active={id === theme} className="sky">
          <i /><i /><i />
        </div>
      ))}
      <Aurora reduced={reduced} />
      <div className="haze" />
      <div className="grain" />
      {!reduced && <Particles theme={theme} />}
    </div>
  )
}

/** Насколько категория сессии подкрашивает сияние. */
const TINT: Record<string, number> = { relax: 0.35, sleep: 0.6, focus: 0.32, float: 0.3, energy: 0.5 }

/** Завесы сияния и облака. Под ними лежит CSS-небо: оно остаётся, если WebGL нет. */
function Aurora({ reduced }: { reduced: boolean }) {
  const host = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const box = host.current!
    const root = document.documentElement
    const surface = createSurface(box, SKY, () => { box.dataset.ready = 'false' })
    if (!surface) return
    box.dataset.ready = 'true'

    // Завесы размыты по природе: трети разрешения достаточно.
    let quality = navigator.hardwareConcurrency <= 4 ? 0.22 : 0.32
    const resize = () => surface.resize(window.innerWidth * quality, window.innerHeight * quality)
    const govern = createGovernor(() => {
      if (quality <= 0.14) return
      quality *= 0.75
      resize()
    })

    const target = { dawn: 0, cloud: 0, tint: [0, 0, 0], strength: 0, deep: 0 }
    const read = () => {
      const mood = root.dataset.mood
      const styles = getComputedStyle(root)
      const [token, strength] = DAY_TINT[dayPart(new Date())]
      target.dawn = root.dataset.theme === 'dawn' ? 1 : 0
      target.cloud = mood === 'float' ? 1 : 0
      target.deep = !mood && token === '--day-night' ? 1 : 0
      if (mood && TINT[mood]) {
        target.strength = TINT[mood]
        target.tint = tokenColor(styles, `--mood-${mood}`)
      } else {
        target.strength = strength
        if (token) target.tint = tokenColor(styles, token)
      }
    }
    read()
    const now = { ...target, level: 0.5 }
    const opened = performance.now()
    const begin = opened - 60_000

    const draw = (time: number) => {
      const intro = reduced ? 1 : Math.min(1, (time - opened) / INTRO)
      surface.draw({
        uT: reduced ? 60 : (time - begin) / 1000, uRes: [surface.canvas.width, surface.canvas.height],
        uDawn: now.dawn, uCloud: now.cloud, uTint: now.tint, uTintK: now.strength, uLevel: now.level,
        uIntro: 1 - (1 - intro) ** 3, uDeep: now.deep,
      })
    }

    let raf = 0
    let lookX = 0
    let last = performance.now()
    let previous = last
    const loop = (time: number) => {
      raf = requestAnimationFrame(loop)
      govern(time - previous)
      previous = time
      if (time - last < 31) return
      const dt = Math.min(0.1, (time - last) / 1000)
      last = time
      const toward = (a: number, b: number, seconds: number) => a + (b - a) * (1 - Math.exp(-dt / seconds))
      now.dawn = toward(now.dawn, target.dawn, 0.3)
      now.cloud = toward(now.cloud, target.cloud, target.cloud ? 5 : 1.5)
      now.strength = toward(now.strength, target.strength, 2)
      now.tint = now.tint.map((c, i) => toward(c, target.tint[i]!, 1))
      now.level = toward(now.level, breathSignal.active ? breathSignal.level : 0.5, 0.9)
      now.deep = toward(now.deep, target.deep, 2)
      const look = readPointer()
      // Кромки стекла ловят свет с той стороны, куда смотрит человек. Обновляем редко: это стиль всей страницы.
      if (Math.abs(look.x - lookX) > 0.04) {
        lookX = look.x
        root.style.setProperty('--look-x', lookX.toFixed(2))
      }
      box.style.transform = `translate3d(${-look.x * PARALLAX.sky}px, ${-look.y * PARALLAX.sky}px, 0)`
      draw(time)
    }
    resize()
    draw(last)
    if (!reduced) raf = requestAnimationFrame(loop)

    const onResize = () => { resize(); draw(last) }
    window.addEventListener('resize', onResize)
    const watch = new MutationObserver(() => {
      read()
      if (!reduced) return
      Object.assign(now, target)
      draw(last)
    })
    watch.observe(root, { attributeFilter: ['data-theme', 'data-mood'] })
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', onResize)
      watch.disconnect()
      surface.destroy()
    }
  }, [reduced])

  return <div ref={host} className="aurora" />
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
    const count = weak ? 16 : window.innerWidth < 768 ? 32 : 60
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
    let session: HTMLElement | null = null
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
      canvas.style.transform = `translate3d(${-look.x * PARALLAX.dust}px, ${-look.y * PARALLAX.dust}px, 0)`
      if (breathSignal.active) {
        session ??= document.querySelector<HTMLElement>('.session')
        if (session && !session.isConnected) session = document.querySelector<HTMLElement>('.session')
        session?.style.setProperty('--breath', breathSignal.level.toFixed(3))
      } else session = null
      const cx = w / 2
      const cy = h * 0.44
      const core = Math.min(w, h) * 0.12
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
