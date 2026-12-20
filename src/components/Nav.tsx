import { motion } from 'framer-motion'
import { NavLink } from 'react-router-dom'
import { EASE, useReducedMotionSetting } from '../lib/motion'
import { Icon, type IconName } from './Icon'

const LINKS: { to: string; label: string; icon: IconName }[] = [
  { to: '/', label: 'Главная', icon: 'home' },
  { to: '/library', label: 'Практики', icon: 'library' },
  { to: '/create', label: 'Создать', icon: 'create' },
  { to: '/stats', label: 'Статистика', icon: 'stats' },
]

/** Снизу на телефоне, сверху на широком экране. */
export function Nav() {
  const reduced = useReducedMotionSetting()
  return (
    <>
    <div aria-hidden className="nav-fade pointer-events-none fixed inset-x-0 bottom-0 z-[19] h-28 flat:h-20 lg:hidden" />
    <nav
      aria-label="Разделы"
      className="glass glass-blur fixed inset-x-3 bottom-[calc(12px+env(safe-area-inset-bottom))] z-20 rounded-panel lg:inset-x-0 lg:bottom-auto lg:top-5 lg:mx-auto lg:w-[1120px]"
    >
      <ul className="flex items-center p-1.5 lg:gap-1 lg:pl-7">
        <li className="mr-auto hidden font-display text-[26px] leading-none lg:block" aria-hidden>Breathe</li>
        {LINKS.map(({ to, label, icon }) => (
          <li key={to} className="flex-1 lg:flex-none">
            <NavLink
              to={to} end={to === '/'}
              className={({ isActive }) =>
                `small relative isolate flex min-h-[54px] flex-col items-center justify-center gap-1 flat:min-h-11 flat:flex-row flat:gap-2 rounded-3xl transition-colors duration-300 lg:min-h-11 lg:px-5 lg:text-[15px] ${
                  isActive ? 'text-primary' : 'text-secondary hover:text-primary'
                }`}
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <motion.span
                      layoutId="nav-pill" aria-hidden className="nav-pill absolute inset-0 -z-10 rounded-3xl"
                      transition={{ duration: reduced ? 0 : 0.6, ease: EASE.settle }}
                    />
                  )}
                  <span className="lg:hidden"><Icon name={icon} size={22} /></span>
                  {label}
                </>
              )}
            </NavLink>
          </li>
        ))}
        <li className="hidden lg:block">
          <NavLink to="/settings" aria-label="Настройки" className="icon-btn !size-11"><Icon name="settings" /></NavLink>
        </li>
      </ul>
    </nav>
    </>
  )
}
