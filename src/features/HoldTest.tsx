import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Icon } from '../components/Icon'
import { Ambient, Orb } from '../components/Orb'
import { Screen } from '../components/Screen'
import { boltLevel } from '../lib/bolt'
import { clock } from '../lib/format'
import { vibrate } from '../lib/haptics'
import { EASE } from '../lib/motion'
import { RetentionChart } from '../stats/RetentionChart'
import { progressStore, saveHold } from '../store/progress'

/** 26,4 с или 1:12 */
const holdTime = (s: number) => (s < 60 ? `${s.toFixed(1).replace('.', ',')} с` : clock(s))

/** Орб без движка сессии: размер задаём один раз. */
const still = (scale: number) => (el: HTMLDivElement | null) => el?.style.setProperty('transform', `scale(${scale})`)

type Stage = 'intro' | 'settle' | 'hold' | 'result'
const SETTLE_SECONDS = 30

/** Тест задержки на спокойном выдохе: насколько экономно ты дышишь в покое. */
export function HoldTest() {
  const navigate = useNavigate()
  const { holds } = progressStore.use()
  const [stage, setStage] = useState<Stage>('intro')
  const [seconds, setSeconds] = useState(0)
  const begin = useRef(0)

  useEffect(() => {
    if (stage !== 'settle' && stage !== 'hold') return
    begin.current = performance.now()
    setSeconds(0)
    const timer = setInterval(() => {
      const elapsed = (performance.now() - begin.current) / 1000
      setSeconds(elapsed)
      if (stage === 'settle' && elapsed >= SETTLE_SECONDS) {
        vibrate(40)
        setStage('hold')
      }
    }, 100)
    return () => clearInterval(timer)
  }, [stage])

  const stop = () => {
    const result = (performance.now() - begin.current) / 1000
    setSeconds(result)
    saveHold(result)
    vibrate([30, 80, 30])
    setStage('result')
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (stage === 'hold' && (e.code === 'Space' || e.key === 'Enter') && !(e.target as HTMLElement).closest('button')) {
        e.preventDefault()
        stop()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const level = boltLevel(seconds)
  const best = holds.length ? Math.max(...holds.map((h) => h.seconds)) : 0
  const back = () => (window.history.state?.idx > 0 ? navigate(-1) : navigate('/'))

  return (
    <Screen title="Тест задержки" still>
      <div data-category="focus" className="mx-auto max-w-[560px]">
        <div className="-mx-3">
          <button type="button" className="icon-btn" aria-label="Назад" onClick={back}><Icon name="back" /></button>
        </div>
        <h1 className={`title mt-4 transition-opacity duration-500 ${stage === 'settle' || stage === 'hold' ? 'opacity-0' : ''}`}>Тест задержки</h1>
        {/* Где нет орба, свет уходит вверх, чтобы не лежать под текстом. */}
        {(stage === 'intro' || stage === 'result') && <Ambient mood="focus" />}

        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={stage}
            initial={{ opacity: 0 }}
            // Итог ждёт, пока свет отойдёт с этого места.
            animate={{ opacity: 1, transition: { duration: 0.45, ease: EASE.settle, delay: stage === 'result' ? 0.45 : 0 } }}
            exit={{ opacity: 0, transition: { duration: 0.45, ease: EASE.settle } }}
            className="mt-6"
          >
            {stage === 'intro' && (
              <>
                <p className="text-[17px] text-secondary">Покажет, насколько спокойно и экономно ты дышишь. Лучше утром, до еды и кофе.</p>
                <ol className="mt-7 grid gap-4">
                  {[
                    'Сядь и полминуты дыши носом как обычно.',
                    'После обычного, не глубокого выдоха зажми нос.',
                    'Нажми, как только почувствуешь первое желание вдохнуть. Это не соревнование на выносливость.',
                  ].map((text, i) => (
                    <li key={text} className="flex gap-4">
                      <span aria-hidden className="num w-4 flex-none text-secondary">{i + 1}</span>
                      <span>{text}</span>
                    </li>
                  ))}
                </ol>
                <button type="button" className="btn btn-primary mt-9 min-h-14 w-full" onClick={() => setStage('settle')}>Начать</button>
                {holds.length > 0 && (
                  <div className="mt-12">
                    <h2 className="heading mb-4">Твои результаты</h2>
                    <RetentionChart points={holds.map((h) => ({ id: h.id, date: new Date(h.at), best: h.seconds }))} />
                  </div>
                )}
                <p className="small mt-10 text-muted">Это ориентир для тренировок, а не медицинский тест.</p>
              </>
            )}

            {stage === 'settle' && (
              <div className="text-center">
                <div aria-hidden className="mx-auto grid w-fit place-items-center [--d:min(46vw,220px)]">
                  <div className="calm-breathe"><Orb kind="inhale" mood="focus" quiet={0.2} shade={1} fade={1.6} scaleRef={still(1)} /></div>
                </div>
                <p className="mt-14 text-[17px]">Дыши носом как обычно</p>
                <p className="num mt-4 text-[64px] font-[250] leading-none">{Math.max(1, Math.ceil(SETTLE_SECONDS - seconds))}</p>
                <button type="button" className="btn btn-quiet mt-10" onClick={() => setStage('hold')}>Сразу к задержке</button>
              </div>
            )}

            {stage === 'hold' && (
              <div className="text-center">
                {/* Орб замер, вокруг медленно расходится кольцо: время идёт, ничего не происходит. */}
                <div aria-hidden className="relative mx-auto grid w-fit place-items-center [--d:min(46vw,220px)]">
                  <span className="hold-ring" style={{ transform: `scale(${1 + Math.min(seconds / 60, 1) * 0.42})` }} />
                  <Orb kind="holdEmpty" mood="focus" quiet={0.2} shade={1} fade={1.6} scaleRef={still(0.86)} />
                </div>
                <p role="status" className="mt-14 text-[17px]">Обычный выдох, зажми нос и не дыши</p>
                <p className="num mt-4 text-[64px] font-[250] leading-none">{seconds.toFixed(1).replace('.', ',')}</p>
                <button type="button" className="btn btn-primary mt-10 min-h-16 w-full text-[17px]" onClick={stop}>
                  Захотелось вдохнуть
                </button>
              </div>
            )}

            {stage === 'result' && (
              <div>
                <p className="hold-hero w-fit">
                  {holdTime(seconds)}
                </p>
                <h2 className="heading mt-4">{level.title}</h2>
                <p className="mt-2 text-secondary">{level.advice}</p>
                {holds.length > 1 && <p className="num mt-4 text-secondary">Лучший результат: {holdTime(best)}</p>}
                <div className="mt-9 grid gap-2">
                  <button type="button" className="btn btn-primary min-h-14" onClick={() => navigate('/practice/long-exhale')}>Подышать медленно</button>
                  <button type="button" className="btn" onClick={() => setStage('intro')}>Готово</button>
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </Screen>
  )
}
