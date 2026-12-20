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
import { progressStore, saveSession, type SessionRecord } from '../store/progress'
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
  return <ActiveSession practice={practice} amount={amount} />
}

function ActiveSession({ practice, amount }: { practice: Practice; amount: number }) {
  const navigate = useNavigate()
  const reduced = useReducedMotionSetting()
  const startedAt = useRef(new Date())
  const [record, setRecord] = useState<SessionRecord | null>(null)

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
    setRecord(next)
  }

  return (
    <Screen title={practice.title} bare>
      <AnimatePresence mode="wait">
        <motion.div
          key={record ? 'feeling' : 'session'}
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          transition={{ duration: reduced ? 0.15 : 0.45, ease: EASE.settle }}
        >
          {record
            ? <Feeling record={record} onDone={() => navigate('/', { replace: true })} />
            : <SessionRunner practice={practice} amount={amount} onFinish={onFinish} />}
        </motion.div>
      </AnimatePresence>
    </Screen>
  )
}
