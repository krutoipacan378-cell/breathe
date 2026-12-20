import '@fontsource-variable/cormorant-garamond/wght.css'
import '@fontsource-variable/manrope/wght.css'
import './styles/index.css'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter } from 'react-router-dom'
import { registerSW } from 'virtual:pwa-register'
import { App } from './App'

// Обновление перезагружает страницу, поэтому ждём главную: сессия и форма не пострадают.
const updateSW = registerSW({
  onNeedRefresh() {
    const apply = () => {
      if (['', '#/'].includes(location.hash)) void updateSW(true)
    }
    apply()
    window.addEventListener('hashchange', apply)
  },
})

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <HashRouter>
      <App />
    </HashRouter>
  </StrictMode>,
)
