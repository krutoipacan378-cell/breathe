import { AnimatePresence, motion } from 'framer-motion'
import { useRef, useState } from 'react'
import { Navigate, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { Screen } from '../components/Screen'
import type { Practice } from '../data/types'
import { EASE, useReducedMotionSetting } from '../lib/motion'
import { isAllowedAmount, needsSafety } from '../lib/practice'
import { Feeling } from '../session/Feeling'
import { SessionRunner } from '../session/SessionRunner'
import type { SessionResult } from '../session/useSession'
import { usePractice } from '../store/custom'
import { findCourse } from '../data/courses'
import { GoodNight } from '../features/GoodNight'
import { completeCourseDay, progressStore, saveSession, type SessionRecord } from '../store/progress'
import { settingsStore } from '../store/settings'

/** Совсем короткие попытки не попадают в историю. */
const MIN_SECONDS = 20

export function Session() {
  const { id } = useParams()
  const [params] = useSearchParams()
  const practice = usePractice(id)
  // Запоминаем при входе: экран не должен исчезать, пока он уходит с анимацией.
  const [blocked] = useState(() => practice !== undefined && needsSafety(practice) && !settingsStore.get().safetyAccepted)

  if (!practice) return <Navigate to="/library" replace />
  if (blocked) return <Navigate to={`/practice/${practice.id}`} replace />
  const requested = Number(params.get('amount'))
  const amount = isAllowedAmount(practice, requested) ? requested : practice.plan.initial
  const course = findCourse(params.get('course'))
  const day = Number(params.get('day'))
  const courseDay = course && course.days[day]?.practiceId === practice.id ? { courseId: course.id, day } : undefined
  return <ActiveSession practice={practice} amount={amount} courseDay={courseDay} />
}

interface ActiveProps {
  practice: Practice
  amount: number
  courseDay?: { courseId: string; day: number }
}

/** Вечерние практики заканчиваются тёмным экраном, а не вопросами. */
const isSleepy = ({ category }: Practice) => category === 'sleep' || category === 'float'

function ActiveSession({ practice, amount, courseDay }: ActiveProps) {
  const navigate = useNavigate()
  const reduced = useReducedMotionSetting()
  const startedAt = useRef(new Date())
  const [record, setRecord] = useState<SessionRecord | null>(null)
  const [night, setNight] = useState(false)

  const onFinish = (result: SessionResult) => {
    if (result.seconds < MIN_SECONDS && !result.completed) {
      navigate(`/practice/${practice.id}`, { replace: true })
      return
    }
    const next: SessionRecord = {
      id: `${startedAt.current.getTime()}`,
      practiceId: practice.id,
      title: practice.title,
      startedAt: startedAt.current.toISOString(),
      ...result,
    }
    // Сохраняем сразу: самочувствие можно пропустить, а практика уже была.
    saveSession(next)
    progressStore.set({ last: { practiceId: practice.id, amount } })
    if (courseDay && result.completed) completeCourseDay(courseDay.courseId, courseDay.day)
    setNight(result.completed && isSleepy(practice))
    setRecord(next)
  }

  const leave = () => navigate(courseDay ? `/course/${courseDay.courseId}` : '/', { replace: true })

  return (
    <Screen title={practice.title} bare>
      <AnimatePresence mode="wait">
        <motion.div
          key={record ? (night ? 'night' : 'feeling') : 'session'}
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          transition={{ duration: reduced ? 0.15 : 0.45, ease: EASE.settle }}
        >
          {record
            ? night
              ? <GoodNight mood={practice.category} onRate={() => setNight(false)} onClose={leave} />
              : <Feeling record={record} mood={practice.category} onDone={leave} />
            : <SessionRunner practice={practice} amount={amount} onFinish={onFinish} />}
        </motion.div>
      </AnimatePresence>
    </Screen>
  )
}
