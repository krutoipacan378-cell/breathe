/**
 * Куда смотрит человек: курсор, касание или наклон телефона. Значения от -1 до 1,
 * сглажены, чтобы свет и небо следовали мягко. Один слушатель на всё приложение.
 */
export const pointer = { x: 0, y: 0, active: false }

const target = { x: 0, y: 0 }
let started = false
let last = 0

function follow() {
  const now = performance.now()
  const dt = Math.min(0.1, (now - last) / 1000)
  last = now
  const k = 1 - Math.exp(-dt / 0.9)
  pointer.x += (target.x - pointer.x) * k
  pointer.y += (target.y - pointer.y) * k
}

/** Вызывать из своего кадра анимации: обновляет сглаженное значение. */
export function readPointer() {
  if (!started) start()
  follow()
  return pointer
}

function start() {
  started = true
  last = performance.now()
  const move = (x: number, y: number) => {
    target.x = Math.max(-1, Math.min(1, (x / window.innerWidth) * 2 - 1))
    target.y = Math.max(-1, Math.min(1, (y / window.innerHeight) * 2 - 1))
    pointer.active = true
  }
  window.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') move(e.clientX, e.clientY) }, { passive: true })
  window.addEventListener('pointerdown', (e) => move(e.clientX, e.clientY), { passive: true })
  document.documentElement.addEventListener('mouseleave', () => { target.x = target.y = 0 })

  // Наклон телефона. Где для него нужен запрос разрешения (iOS), не спрашиваем.
  type Orientation = typeof DeviceOrientationEvent & { requestPermission?: unknown }
  const Event = window.DeviceOrientationEvent as Orientation | undefined
  if (Event && typeof Event.requestPermission !== 'function' && matchMedia('(pointer: coarse)').matches) {
    let base: { beta: number; gamma: number } | null = null
    window.addEventListener('deviceorientation', (e) => {
      if (e.beta === null || e.gamma === null) return
      base ??= { beta: e.beta, gamma: e.gamma }
      // Опорное положение медленно подтягивается: держать телефон можно как угодно.
      base.beta += (e.beta - base.beta) * 0.01
      base.gamma += (e.gamma - base.gamma) * 0.01
      target.x = Math.max(-1, Math.min(1, (e.gamma - base.gamma) / 18))
      target.y = Math.max(-1, Math.min(1, (e.beta - base.beta) / 18))
      pointer.active = true
    }, { passive: true })
  }
}
