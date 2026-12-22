import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { useCourses, type CourseState } from '../lib/courses'
import { plural } from '../lib/format'
import { courseCover, ramp, toCss } from '../lib/light'
import { settingsStore } from '../store/settings'

/** Курсы на главной: начатые первыми. */
export function CourseShelf() {
  const states = useCourses()
  if (states.length === 0) return null
  const sorted = [...states].sort((a, b) => Number(b.started && b.next !== null) - Number(a.started && a.next !== null))
  return (
    <section className="min-w-0">
      <div className="mb-5 flex items-baseline justify-between gap-4">
        <h2 className="heading">Курсы</h2>
        <Link to="/courses" className="small min-h-11 content-center text-secondary underline-offset-4 hover:underline">Все курсы</Link>
      </div>
      <ul className="no-scrollbar -mx-5 flex snap-x scroll-px-5 gap-3 overflow-x-auto px-5 md:-mx-10 md:scroll-px-10 md:px-10 lg:mx-0 lg:grid lg:grid-cols-3 lg:gap-4 lg:overflow-visible lg:px-0">
        {sorted.slice(0, 3).map((state) => (
          <li key={state.course.id} className="flex w-[256px] flex-none snap-start lg:w-auto"><CourseCard state={state} /></li>
        ))}
      </ul>
    </section>
  )
}

export function CourseCard({ state }: { state: CourseState }) {
  const { course, done, next } = state
  const total = course.days.length
  const status = next === null
    ? 'Пройден'
    : done.length > 0
      ? `День ${next + 1} из ${total}`
      : `${total} ${plural(total, 'день', 'дня', 'дней')}`
  const { theme } = settingsStore.use()
  const cover = useMemo(() => {
    const deep = ramp(course.category, 0, theme)[6]!
    return {
      // Каждый день курса — кольцо: пройденные светятся.
      '--cover': courseCover(course.category, total, done, theme),
      '--deep': toCss(deep),
    } as React.CSSProperties
  }, [course, done, theme, total])
  return (
    <Link
      to={`/course/${course.id}`} data-category={course.category} style={cover}
      className="cover pressable flex min-h-[260px] w-full flex-col justify-end overflow-hidden rounded-card p-6 md:min-h-[320px]"
    >
      <span className="name">{course.title}</span>
      <span className="mt-2 text-[15px] leading-[1.4] text-secondary">{course.why}</span>
      <span className="small num mt-3 text-secondary">{status}</span>
    </Link>
  )
}
