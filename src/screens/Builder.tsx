import { useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { LiveOrb } from '../components/LiveOrb'
import { Screen } from '../components/Screen'
import { EffectCard } from '../features/EffectCard'
import type { Rhythm } from '../lib/effect'
import { Stepper } from '../components/Stepper'
import { clock } from '../lib/format'
import { customStore, recipePhases, saveRecipe, type CustomRecipe } from '../store/custom'

const FIELDS = [
  { key: 'inhale', label: 'Вдох', min: 1 },
  { key: 'holdFull', label: 'Задержка после вдоха', min: 0 },
  { key: 'exhale', label: 'Выдох', min: 1 },
  { key: 'holdEmpty', label: 'Задержка после выдоха', min: 0 },
] as const

const DEFAULTS: Omit<CustomRecipe, 'id'> = {
  title: '', inhale: 4, holdFull: 2, exhale: 6, holdEmpty: 0, cycles: 20,
}

export function Builder() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [existing] = useState(() => customStore.get().recipes.find((r) => r.id === id))
  const [recipe, setRecipe] = useState<Omit<CustomRecipe, 'id'>>(existing ?? DEFAULTS)
  const { inhale, holdFull, exhale, holdEmpty, cycles } = recipe
  const phases = useMemo(
    () => recipePhases({ inhale, holdFull, exhale, holdEmpty }),
    [inhale, holdFull, exhale, holdEmpty],
  )
  const rhythm = useMemo(() => ({ inhale, holdFull, exhale, holdEmpty }), [inhale, holdFull, exhale, holdEmpty])
  const total = (inhale + holdFull + exhale + holdEmpty) * cycles
  const patch = (change: Partial<CustomRecipe>) => setRecipe((r) => ({ ...r, ...change }))
  /** Новый ритм с бегунка эффекта; длительность всей практики остаётся прежней. */
  const tune = (next: Rhythm) => setRecipe((r) => {
    const before = (r.inhale + r.holdFull + r.exhale + r.holdEmpty) * r.cycles
    const cycle = next.inhale + next.holdFull + next.exhale + next.holdEmpty
    return { ...r, ...next, cycles: Math.min(200, Math.max(1, Math.round(before / cycle))) }
  })

  const save = () => {
    const recipeId = existing?.id ?? `my-${Date.now()}`
    saveRecipe({ ...recipe, title: recipe.title.trim() || 'Моя практика', id: recipeId })
    navigate(`/practice/${recipeId}`, { replace: Boolean(existing) })
  }

  return (
    <Screen title={existing ? 'Изменить практику' : 'Создать практику'}>
      <form
        data-category="custom" className="grid gap-x-20 lg:grid-cols-[5fr_6fr]"
        onSubmit={(e) => { e.preventDefault(); save() }}
      >
        <div className="pt-4 lg:self-start lg:pt-6">
          <h1 className="cover-title">{existing ? 'Изменить практику' : 'Своя практика'}</h1>
          <p className="mt-4 text-[17px]">Собери ритм под себя.</p>
          {/* Кольца строятся из секунд: меняешь фазу, и колодец перестраивается. */}
          <div className="pointer-events-none mx-auto my-16 w-fit [--d:min(46vw,190px)] lg:my-20 lg:[--d:240px]">
            <LiveOrb phases={phases} mood="custom" rhythm quiet={1.4} shade={0.5} />
          </div>
          <p role="status" className="num text-secondary">Вся практика: {clock(total)}</p>
          <div className="mt-6 hidden lg:block"><EffectCard rhythm={rhythm} onTune={tune} /></div>
        </div>

        <div className="mt-8 lg:mt-5">
          <div className="glass rounded-panel px-5 py-2 md:px-7">
            {FIELDS.map(({ key, label, min }) => (
              <Stepper
                key={key} label={label} unit="с" min={min} max={60} step={0.5} value={recipe[key]}
                onChange={(value) => patch({ [key]: value })}
              />
            ))}
            <Stepper label="Циклов" min={1} max={200} step={1} value={cycles} onChange={(value) => patch({ cycles: value })} />
          </div>
          <div className="mt-6 lg:hidden"><EffectCard rhythm={rhythm} onTune={tune} /></div>
          {holdFull + holdEmpty > 20 && (
            <p className="mt-4 text-secondary">Задержки долгие. Делай это только сидя или лёжа и не терпи через силу.</p>
          )}
          <label className="mt-7 grid gap-2">
            <span className="text-secondary">Название</span>
            <input
              className="field" maxLength={40} value={recipe.title} placeholder="Моя практика"
              onChange={(e) => patch({ title: e.target.value })}
            />
          </label>
          <button type="submit" className="btn btn-primary mt-7 min-h-14 w-full lg:w-60">Сохранить</button>
        </div>
      </form>
    </Screen>
  )
}
