import { motion } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import { Orb } from '../components/Orb'
import type { Mood } from '../lib/light'

interface Props {
  mood: Mood
  onRate: () => void
  onClose: () => void
}

/** Конец вечерней практики: экран гаснет, ничего не просит. Коснись, чтобы вернуться. */
export function GoodNight({ mood, onRate, onClose }: Props) {
  const [awake, setAwake] = useState(false)
  const heading = useRef<HTMLHeadingElement>(null)
  useEffect(() => heading.current?.focus(), [])

  return (
    <section className="flex min-h-dvh flex-col items-center justify-center px-6 text-center" onClick={() => setAwake(true)}>
      <motion.div
        aria-hidden className="pointer-events-none fixed inset-0 bg-black"
        initial={{ opacity: 0 }} animate={{ opacity: awake ? 0.35 : 0.82 }} transition={{ duration: awake ? 0.9 : 12 }}
      />
      <motion.div
        className="relative"
        initial={{ opacity: 0 }} animate={{ opacity: awake ? 1 : [0, 1, 1, 0.12] }}
        transition={awake ? { duration: 0.9 } : { duration: 14, times: [0, 0.15, 0.55, 1] }}
      >
        {/* Орб опускается и гаснет вместе с экраном. */}
        <motion.div
          aria-hidden className="mx-auto mb-10 w-fit [--d:min(34vw,160px)]"
          initial={{ scale: 1, y: 0, opacity: 1 }}
          animate={awake ? { scale: 0.8, y: 8, opacity: 0.8 } : { scale: 0.62, y: 24, opacity: 0.35 }}
          transition={{ duration: awake ? 0.9 : 14, ease: [0.22, 0.8, 0.24, 1] }}
        >
          <Orb kind="holdEmpty" mood={mood} shade={0.6} fade={4} scaleRef={(el) => el?.style.setProperty('transform', 'scale(.9)')} />
        </motion.div>
        <h1 ref={heading} tabIndex={-1} className="greeting">Спокойной ночи</h1>
        <p className="mt-3 text-secondary">Можно просто закрыть глаза</p>
        <div className="mt-12 flex justify-center gap-2" style={{ visibility: awake ? 'visible' : 'hidden' }}>
          <button type="button" className="btn btn-quiet" onClick={onRate}>Отметить самочувствие</button>
          <button type="button" className="btn" onClick={onClose}>Закрыть</button>
        </div>
      </motion.div>
    </section>
  )
}
