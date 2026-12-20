import { useEffect, useState } from 'react'

const EVENTS = ['pointermove', 'pointerdown', 'keydown'] as const

/** true, если человек давно не касался экрана. */
export function useIdle(ms: number, enabled: boolean): boolean {
  const [idle, setIdle] = useState(false)
  useEffect(() => {
    setIdle(false)
    if (!enabled) return
    let timer = setTimeout(() => setIdle(true), ms)
    const wake = () => {
      setIdle(false)
      clearTimeout(timer)
      timer = setTimeout(() => setIdle(true), ms)
    }
    EVENTS.forEach((e) => window.addEventListener(e, wake, { passive: true }))
    return () => {
      clearTimeout(timer)
      EVENTS.forEach((e) => window.removeEventListener(e, wake))
    }
  }, [ms, enabled])
  return idle
}
