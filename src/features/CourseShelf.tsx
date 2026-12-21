import { Link } from 'react-router-dom'
import { useCourses, type CourseState } from '../lib/courses'
import { plural } from '../lib/format'

/** Курсы на главной: начатые первыми. */
export function CourseShelf() {
  const states = useCourses()
  if (states.length === 0) return null
  const sorted = [...states].sort((a, b) => Number(b.started && b.next !== null) - Number(a.started && a.next !== null))
  return (
    <section className="min-w-0">
      <div className="mb-4 flex items-baseline justify-between gap-4">
        <h2 className="heading">Курсы</h2>
        <Link to="/courses" className="small min-h-11 content-center text-secondary underline-offset-4 hover:underline">Все курсы</Link>
      </div>
      <ul className="no-scrollbar -mx-5 flex snap-x scroll-px-5 gap-3 overflow-x-auto px-5 md:-mx-10 md:scroll-px-10 md:px-10 lg:mx-0 lg:grid lg:grid-cols-3 lg:gap-4 lg:overflow-visible lg:px-0">
        {sorted.slice(0, 3).map((state) => (
          <li key={state.course.id} className="flex w-[264px] flex-none snap-start lg:w-auto"><CourseCard state={state} /></li>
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
  return (
    <Link
      to={`/course/${course.id}`} data-category={course.category}
      className="course-card pressable glass relative isolate flex w-full flex-col overflow-hidden rounded-card p-5"
    >
      <span aria-hidden className="atmos -z-10" />
      <span className="name">{course.title}</span>
      <span className="mt-1 text-[15px] text-secondary">{course.why}</span>
      {/* Дни курса — звёзды на нити: пройденные светятся, следующая мерцает. */}
      <span aria-hidden className="course-thread mt-auto pt-6">
        {course.days.map((_, i) => (
          <i key={i} data-state={done.includes(i) ? 'done' : i === next ? 'next' : 'todo'} />
        ))}
      </span>
      <span className="small num mt-3 text-muted">{status}</span>
    </Link>
  )
}
