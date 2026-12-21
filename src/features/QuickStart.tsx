import { Link } from 'react-router-dom'
import { audio } from '../audio/AudioEngine'

/** Две быстрые дороги с главной: помощь за минуту и тест задержки. */
export function QuickStart() {
  return (
    <ul className="grid grid-cols-2 gap-3 md:gap-4">
      <li className="grid">
        <Link
          to="/session/sigh?amount=1" data-category="relax" onClick={() => audio.unlock()}
          className="pressable glass quick flex min-h-[72px] flex-col items-start gap-2 rounded-card p-4 text-left md:flex-row md:items-center md:gap-4 md:px-6"
        >
          {/* Вздох: два вдоха подряд и длинный выдох. */}
          <svg aria-hidden viewBox="0 0 32 32" className="quick-glyph"><path d="M3 24 C6 24 7 12 10 12 C12 12 12 16 13 16 C14 16 15 7 17 7 C21 7 24 24 29 24" /></svg>
          <span className="flex min-w-0 flex-col">
          <span className="font-medium">Помощь сейчас</span>
          <span className="small text-secondary">Минута, и станет легче</span>
          </span>
        </Link>
      </li>
      <li className="grid">
        <Link
          to="/test" data-category="focus"
          className="pressable glass quick flex min-h-[72px] flex-col items-start gap-2 rounded-card p-4 text-left md:flex-row md:items-center md:gap-4 md:px-6"
        >
          {/* Задержка: дуга секундомера вокруг тихой точки. */}
          <svg aria-hidden viewBox="0 0 32 32" className="quick-glyph"><circle cx="16" cy="17" r="10" opacity=".3" /><path d="M16 7 A10 10 0 0 1 25.5 20" /><circle cx="16" cy="17" r="2.2" className="fill-current" /></svg>
          <span className="flex min-w-0 flex-col">
          <span className="font-medium">Тест задержки</span>
          <span className="small text-secondary">Сколько ты не дышишь спокойно</span>
          </span>
        </Link>
      </li>
    </ul>
  )
}
