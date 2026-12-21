import { useMemo } from 'react'
import { COURSES, type Course } from '../data/courses'
import { progressStore } from '../store/progress'

export interface CourseState {
  course: Course
  done: number[]
  /** Следующий непройденный день, или null, если курс закончен. */
  next: number | null
  started: boolean
}

export function courseState(course: Course, done: number[]): CourseState {
  const next = course.days.findIndex((_, i) => !done.includes(i))
  return { course, done, next: next === -1 ? null : next, started: done.length > 0 }
}

export function useCourses(): CourseState[] {
  const { courses } = progressStore.use()
  return useMemo(() => COURSES.map((c) => courseState(c, courses[c.id] ?? [])), [courses])
}

/** Адрес сессии дня курса: после неё день отметится. */
export const courseSessionUrl = (course: Course, day: number) => {
  const { practiceId, amount } = course.days[day]!
  return `/session/${practiceId}?amount=${amount}&course=${course.id}&day=${day}`
}
