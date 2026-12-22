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
      className="bar fixed inset-x-3 bottom-[calc(12px+env(safe-area-inset-bottom))] z-20 rounded-full lg:inset-x-0 lg:bottom-auto lg:top-5 lg:mx-auto lg:w-fit"
    >
      <ul className="flex items-center p-1.5 lg:gap-0.5">
        <li className="hidden pb-1 pl-5 pr-6 font-display text-[26px] leading-none tracking-[-0.02em] lg:block" aria-hidden>Breathe</li>
        {LINKS.map(({ to, label, icon }) => (
          <li key={to} className="flex-1 lg:flex-none">
            <NavLink
              to={to} end={to === '/'}
              className={({ isActive }) =>
                `small max-[350px]:!text-[12px] max-[350px]:tracking-[-0.035em] relative isolate flex min-h-[54px] flex-col items-center justify-center gap-1 flat:min-h-11 flat:flex-row flat:gap-2 rounded-full transition-colors duration-300 lg:min-h-11 lg:px-5 lg:text-[15px] ${
                  isActive ? 'text-[var(--button-text)]' : 'text-secondary hover:text-primary'
                }`}
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <motion.span
                      layoutId="nav-pill" aria-hidden className="nav-pill absolute inset-0 -z-10 rounded-full"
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
