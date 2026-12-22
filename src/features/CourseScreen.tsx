import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { audio } from '../audio/AudioEngine'
import { BreathLine, glyphOf } from '../components/BreathLine'
import { Icon } from '../components/Icon'
import { Ambient } from '../components/Orb'
import { SafetyDialog } from '../components/SafetyDialog'
import { Screen } from '../components/Screen'
import { findCourse } from '../data/courses'
import { courseSessionUrl, courseState } from '../lib/courses'
import { needsSafety, practiceLength } from '../lib/practice'
import { NotFound } from '../screens/NotFound'
import { usePractices } from '../store/custom'
import { progressStore } from '../store/progress'
import { settingsStore } from '../store/settings'

export function CourseScreen() {
  const navigate = useNavigate()
  const course = findCourse(useParams().id)
  const { courses } = progressStore.use()
  const { safetyAccepted } = settingsStore.use()
  const practices = usePractices()
  const [pending, setPending] = useState<number | null>(null)
  if (!course) return <NotFound />

  const { done, next } = courseState(course, courses[course.id] ?? [])
  const practiceOf = (day: number) => practices.find((p) => p.id === course.days[day]!.practiceId)!
  const launch = (day: number) => {
    audio.unlock()
    navigate(courseSessionUrl(course, day))
  }
  const start = (day: number) =>
    needsSafety(practiceOf(day)) && !safetyAccepted ? setPending(day) : launch(day)
  const back = () => (window.history.state?.idx > 0 ? navigate(-1) : navigate('/courses'))
  const target = next ?? 0

  return (
    <Screen title={course.title} still>
      <div data-category={course.category}>
        <Ambient mood={course.category} />
        <div className="-mx-3">
          <button type="button" className="icon-btn" aria-label="Назад" onClick={back}><Icon name="back" /></button>
        </div>
        <div className="grid gap-x-20 lg:mt-6 lg:grid-cols-[5fr_6fr]">
          <div className="lg:sticky lg:top-32 lg:self-start">
            <h1 className="title mt-4">{course.title}</h1>
            <p className="mt-2 max-w-[34ch] text-[17px] text-secondary">{course.why}</p>
            <p className="num mt-6 text-secondary">
              {next === null ? 'Курс пройден. Можно повторить любой день.' : `Пройдено ${done.length} из ${course.days.length}`}
            </p>
            <div className="dock">
              <button type="button" className="btn btn-primary pointer-events-auto min-h-14 w-full text-[17px] lg:w-60" onClick={() => start(target)}>
                {next === null ? 'Повторить первый день' : `Начать день ${target + 1}`}
              </button>
            </div>
          </div>

          <ol className="course-path mt-10 grid gap-3 pb-24 lg:mt-5 lg:pb-0">
            {course.days.map((day, i) => {
              const practice = practiceOf(i)
              const finished = done.includes(i)
              return (
                <li key={i} data-category={practice.category} data-state={finished ? 'done' : i === next ? 'next' : 'todo'}>
                  <button
                    type="button" onClick={() => start(i)}
                    className={`pressable glass relative isolate flex w-full items-center gap-4 rounded-card p-4 text-left md:p-5 ${i === next ? 'course-next' : ''}`}
                  >
                    <span aria-hidden className="course-star num grid size-10 flex-none place-items-center rounded-full text-[15px]">
                      {finished ? '✓' : i + 1}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="sr-only">День {i + 1}{finished ? ', пройден' : ''}: </span>
                      <span className="block font-medium">{day.note}</span>
                      <span className="small num block text-secondary">{practice.title}, {practiceLength(practice, day.amount)}</span>
                    </span>
                    <BreathLine phases={glyphOf(practice)} className="hidden h-9 w-24 flex-none sm:block" />
                  </button>
                </li>
              )
            })}
          </ol>
        </div>
        <p className="small text-muted lg:mt-10">
          Пропустил день? Ничего страшного, продолжай с того места, где остановился. <Link className="underline underline-offset-4" to="/courses">Все курсы</Link>
        </p>
      </div>
      <SafetyDialog
        open={pending !== null}
        onClose={() => setPending(null)}
        onAccept={() => {
          settingsStore.set({ safetyAccepted: true })
          const day = pending
          setPending(null)
          if (day !== null) launch(day)
        }}
      />
    </Screen>
  )
}
