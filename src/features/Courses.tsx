import { Screen } from '../components/Screen'
import { useCourses } from '../lib/courses'
import { CourseCard } from './CourseShelf'

export function Courses() {
  const states = useCourses()
  return (
    <Screen title="Курсы">
      <h1 className="cover-title pt-4 lg:pt-6">Курсы</h1>
      <p className="mt-4 text-[17px] max-w-[44ch] text-secondary">По одной практике в день. Каждая следующая чуть глубже прошлой.</p>
      <ul className="mt-8 grid gap-3 md:grid-cols-2 md:gap-4 lg:grid-cols-3">
        {states.map((state) => <li key={state.course.id} className="grid"><CourseCard state={state} /></li>)}
      </ul>
    </Screen>
  )
}
