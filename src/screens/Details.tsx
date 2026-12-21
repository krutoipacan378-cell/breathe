import { useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { audio } from '../audio/AudioEngine'
import { BreathLine, glyphOf } from '../components/BreathLine'
import { FavoriteButton } from '../components/FavoriteButton'
import { Icon } from '../components/Icon'
import { DIFFICULTY } from '../components/PracticeCard'
import { RadioChips } from '../components/RadioChips'
import { SafetyDialog } from '../components/SafetyDialog'
import { Screen } from '../components/Screen'
import { CATEGORIES } from '../data/practices'
import type { Practice } from '../data/types'
import { plural } from '../lib/format'
import { isAllowedAmount, needsSafety, practiceLength } from '../lib/practice'
import { deleteRecipe, usePractice } from '../store/custom'
import { progressStore } from '../store/progress'
import { settingsStore } from '../store/settings'
import { NotFound } from './NotFound'
import { EffectCard } from '../features/EffectCard'
import type { Rhythm } from '../lib/effect'

/** Ритм своей практики для оценки эффекта. */
const rhythmOf = (practice: Practice): Rhythm => {
  const r: Rhythm = { inhale: 0, holdFull: 0, exhale: 0, holdEmpty: 0 }
  for (const phase of practice.program[0]?.phases ?? []) if (phase.kind in r) r[phase.kind as keyof Rhythm] += phase.seconds
  return r
}

export function Details() {
  const found = usePractice(useParams().id)
  // После удаления экран ещё уходит с анимацией, поэтому помним практику.
  const kept = useRef(found)
  if (found) kept.current = found
  const practice = found ?? kept.current
  return practice ? <PracticeDetails practice={practice} /> : <NotFound />
}

function PracticeDetails({ practice }: { practice: Practice }) {
  const navigate = useNavigate()
  const { last } = progressStore.use()
  const { safetyAccepted } = settingsStore.use()
  const { plan } = practice
  const [amount, setAmount] = useState(() =>
    last?.practiceId === practice.id && isAllowedAmount(practice, last.amount) ? last.amount : plan.initial,
  )
  const [safety, setSafety] = useState<'start' | 'read' | null>(null)
  const risky = needsSafety(practice)

  const begin = () => {
    // Касание есть только здесь, поэтому звук включаем до перехода.
    audio.unlock()
    navigate(`/session/${practice.id}?amount=${amount}`)
  }
  const back = () => (window.history.state?.idx > 0 ? navigate(-1) : navigate('/library'))

  return (
    <Screen title={practice.title} still>
      <div data-category={practice.category}>
        <div className="-mx-3 flex justify-between">
          <button type="button" className="icon-btn" aria-label="Назад" onClick={back}><Icon name="back" /></button>
          <div className="flex">
            {practice.category === 'custom' && (
              <Link to={`/create/${practice.id}`} className="icon-btn" aria-label="Изменить"><Icon name="edit" /></Link>
            )}
            <FavoriteButton id={practice.id} title={practice.title} />
          </div>
        </div>

        <div className="grid gap-x-20 lg:mt-6 lg:grid-cols-[5fr_6fr]">
          <div className="lg:sticky lg:top-32 lg:self-start">
            {/* Обложка: окно в небо категории, крупный заголовок и линия ритма как горизонт. */}
            <div data-category={practice.category} className="window glass relative isolate mb-8 mt-3 overflow-hidden rounded-panel px-6 pt-7 md:px-8 md:pt-9">
              <span aria-hidden className="atmos -z-10" />
              <p className="small tracking-[0.16em] text-secondary uppercase">
                {CATEGORIES.find((c) => c.id === practice.category)?.title ?? 'Моя практика'}
              </p>
              <h1 className="cover-title mt-3">{practice.title}</h1>
              <p className="mt-3 max-w-[34ch] text-[17px] text-secondary">{practice.why}</p>
              <BreathLine phases={glyphOf(practice)} dot bleed className="-mx-6 mt-8 h-28 md:-mx-8" />
            </div>

            {plan.type === 'cycles' ? (
              <p className="num text-secondary">
                {amount} {plural(amount, 'цикл', 'цикла', 'циклов')}, {practiceLength(practice, amount)}
              </p>
            ) : (
              <RadioChips
                legend={plan.type === 'minutes' ? 'Длительность, минут' : `Вдохов в раунде, раундов: ${plan.rounds}`}
                name="amount" value={String(amount)} onChange={(v) => setAmount(Number(v))}
                options={plan.options.map((n) => ({ value: String(n), label: String(n) }))}
              />
            )}
            {plan.type === 'breaths' && (
              <p className="small num mt-3 text-muted">{practiceLength(practice, amount)}, зависит от твоих задержек</p>
            )}

            <div className="dock">
              <button
                type="button" className="btn btn-primary pointer-events-auto min-h-14 w-full text-[17px] lg:w-60"
                onClick={() => (risky && !safetyAccepted ? setSafety('start') : begin())}
              >
                Начать
              </button>
            </div>
          </div>

          <div className="mt-12 grid gap-11 pb-20 lg:mt-5 lg:pb-0">
            {risky && (
              <p className="border-l-2 border-accent pl-4">
                Только сидя или лёжа, никогда в воде или за рулём.{' '}
                <button type="button" className="min-h-6 underline underline-offset-4" onClick={() => setSafety('read')}>
                  Все правила
                </button>
              </p>
            )}
            {practice.category === 'custom' && <EffectCard rhythm={rhythmOf(practice)} />}
            <section>
              <h2 className="heading mb-4">Как делать</h2>
              <ol className="grid gap-4">
                {practice.how.map((text, i) => (
                  <li key={text} className="flex gap-4">
                    <span aria-hidden className="num w-4 flex-none text-accent">{i + 1}</span>
                    <span className="max-w-[52ch]">{text}</span>
                  </li>
                ))}
              </ol>
            </section>
            <section>
              <h2 className="heading mb-3">Что почувствуешь</h2>
              <p className="max-w-[56ch]">{practice.feel}</p>
              {practice.note && <p className="mt-3 max-w-[56ch] text-secondary">{practice.note}</p>}
            </section>
            <dl className="small grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-muted">
              <dt>Ритм</dt><dd>{practice.rhythm}</dd>
              <dt>Сложность</dt><dd>{DIFFICULTY[practice.difficulty]}</dd>
            </dl>
            {practice.category === 'custom' && (
              <DeleteButton onDelete={() => { navigate('/library?filter=custom', { replace: true }); deleteRecipe(practice.id) }} />
            )}
          </div>
        </div>
      </div>
      <SafetyDialog
        open={safety !== null}
        onClose={() => setSafety(null)}
        onAccept={() => {
          settingsStore.set({ safetyAccepted: true })
          setSafety(null)
          if (safety === 'start') begin()
        }}
      />
    </Screen>
  )
}

function DeleteButton({ onDelete }: { onDelete: () => void }) {
  const [sure, setSure] = useState(false)
  return (
    <button type="button" className="btn btn-quiet justify-self-start text-danger" onClick={() => (sure ? onDelete() : setSure(true))}>
      {sure ? 'Точно удалить' : 'Удалить практику'}
    </button>
  )
}
