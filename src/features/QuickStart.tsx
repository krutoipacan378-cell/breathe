import { Link } from 'react-router-dom'
import { audio } from '../audio/AudioEngine'

const LINK = 'pressable glass flex min-h-[88px] w-full flex-col justify-center rounded-card px-5 py-4 md:min-h-[104px] md:px-7'

/** Две быстрые дороги с главной: помощь за минуту и тест задержки. */
export function QuickStart() {
  return (
    <ul className="grid grid-cols-2 gap-2 md:gap-3">
      <li className="flex">
        <Link to="/session/sigh?amount=1" onClick={() => audio.unlock()} className={LINK}>
          <span className="name">Помощь сейчас</span>
          <span className="small mt-1 text-secondary">Минута, и станет легче</span>
        </Link>
      </li>
      <li className="flex">
        <Link to="/test" className={LINK}>
          <span className="name">Тест задержки</span>
          <span className="small mt-1 text-secondary">Сколько ты не дышишь спокойно</span>
        </Link>
      </li>
    </ul>
  )
}
