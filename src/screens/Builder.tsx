import { useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { BreathLine } from '../components/BreathLine'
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
        data-category="relax" className="grid gap-x-20 lg:grid-cols-[5fr_6fr]"
        onSubmit={(e) => { e.preventDefault(); save() }}
      >
        <div className="pt-4 lg:sticky lg:top-32 lg:self-start lg:pt-6">
          <div className="window glass relative isolate overflow-hidden rounded-panel px-6 pt-7 md:px-8 md:pt-9">
            <span aria-hidden className="atmos -z-10" />
            <h1 className="cover-title">{existing ? 'Изменить практику' : 'Своя практика'}</h1>
            <p className="mt-3 text-secondary">Собери ритм под себя.</p>
            <BreathLine phases={phases} dot bleed className="-mx-6 mt-8 h-28 md:-mx-8" />
          </div>
          <p role="status" className="num mt-5 text-secondary">Вся практика: {clock(total)}</p>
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
