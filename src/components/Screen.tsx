import { motion } from 'framer-motion'
import { useEffect, useRef, type ReactNode } from 'react'
import { EASE, useReducedMotionSetting } from '../lib/motion'

let firstScreen = true

interface Props {
  title: string
  children: ReactNode
  className?: string
  /** Экран сессии занимает всё окно без полей. */
  bare?: boolean
  /** Только прозрачность: transform у родителя сдвинул бы закреплённую кнопку. */
  still?: boolean
}

/** Обёртка экрана: переход, заголовок вкладки и фокус для скринридера. */
export function Screen({ title, children, className = '', bare = false, still = false }: Props) {
  const ref = useRef<HTMLElement>(null)
  const reduced = useReducedMotionSetting()
  const flat = reduced || bare || still

  useEffect(() => {
    document.title = title === 'Breathe' ? title : `${title}. Breathe`
  }, [title])

  useEffect(() => {
    window.scrollTo(0, 0)
    const heading = ref.current?.querySelector('h1')
    heading?.setAttribute('tabindex', '-1')
    if (firstScreen) firstScreen = false
    else if (!ref.current?.contains(document.activeElement)) heading?.focus({ preventScroll: true })
  }, [])

  return (
    <motion.main
      ref={ref}
      id="content"
      className={bare ? '' : `mx-auto w-full max-w-[1120px] px-5 pb-40 pt-[calc(20px+env(safe-area-inset-top))] md:px-10 lg:px-0 lg:pb-28 lg:pt-32 ${className}`}
      initial={{ opacity: 0, y: flat ? 0 : 12 }}
      animate={{ opacity: 1, y: 0, transition: { duration: reduced ? 0.15 : 0.52, ease: EASE.settle } }}
      exit={{ opacity: 0, y: flat ? 0 : -8, transition: { duration: reduced ? 0.15 : 0.26, ease: EASE.leave } }}
    >
      {children}
    </motion.main>
  )
}
