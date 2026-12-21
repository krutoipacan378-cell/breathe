import { AnimatePresence, MotionConfig } from 'framer-motion'
import { useEffect } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import { audio } from './audio/AudioEngine'
import { Background } from './components/Background'
import { Nav } from './components/Nav'
import { useReducedMotionSetting } from './lib/motion'
import { CourseScreen } from './features/CourseScreen'
import { Courses } from './features/Courses'
import { HoldTest } from './features/HoldTest'
import { Builder } from './screens/Builder'
import { Details } from './screens/Details'
import { Home } from './screens/Home'
import { Library } from './screens/Library'
import { NotFound } from './screens/NotFound'
import { Session } from './screens/Session'
import { Settings } from './screens/Settings'
import { Stats } from './screens/Stats'
import { settingsStore } from './store/settings'

export function App() {
  const location = useLocation()
  const inSession = location.pathname.startsWith('/session/')
  // На экране практики внизу стоит «Начать», вкладки там только мешают.
  const inDetails = /^\/(practice|course|test)(\/|$)/.test(location.pathname)
  useAppearance()

  return (
    <MotionConfig reducedMotion="user">
      <Background />
      {!inSession && (
        <a
          href="#content"
          className="btn btn-primary fixed left-4 top-4 z-50 -translate-y-24 focus:translate-y-0"
          onClick={(e) => {
            // Хеш занят роутером, поэтому двигаем фокус сами.
            e.preventDefault()
            document.querySelector<HTMLElement>('#content h1')?.focus()
          }}
        >
          К содержимому
        </a>
      )}
      <div className={`transition-[opacity,visibility] duration-500 ${
          inSession ? 'invisible opacity-0' : inDetails ? 'max-lg:invisible max-lg:opacity-0' : ''
        }`} inert={inSession}>
        <Nav />
      </div>
      <AnimatePresence mode="wait">
        <Routes location={location} key={location.pathname}>
          <Route path="/" element={<Home />} />
          <Route path="/library" element={<Library />} />
          <Route path="/practice/:id" element={<Details />} />
          <Route path="/session/:id" element={<Session />} />
          <Route path="/create" element={<Builder />} />
          <Route path="/create/:id" element={<Builder />} />
          <Route path="/courses" element={<Courses />} />
          <Route path="/course/:id" element={<CourseScreen />} />
          <Route path="/test" element={<HoldTest />} />
          <Route path="/stats" element={<Stats />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </AnimatePresence>
    </MotionConfig>
  )
}

/** Переносит настройки туда, где о них узнают стили и звук. */
function useAppearance() {
  const { theme, sounds } = settingsStore.use()
  const reduced = useReducedMotionSetting()

  useEffect(() => {
    const root = document.documentElement
    root.dataset.theme = theme
    document.querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', getComputedStyle(root).getPropertyValue('--bg-0').trim())
  }, [theme])
  useEffect(() => {
    document.documentElement.dataset.motion = reduced ? 'reduced' : 'full'
  }, [reduced])
  useEffect(() => audio.setSounds(sounds), [sounds])
}
