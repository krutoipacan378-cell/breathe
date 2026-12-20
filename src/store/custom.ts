import { useMemo } from 'react'
import type { Practice } from '../data/types'
import { PRACTICES } from '../data/practices'
import type { PhaseSpec } from '../engine/types'
import { progressStore } from './progress'
import { createStore } from './createStore'

export interface CustomRecipe {
  id: string
  title: string
  inhale: number
  holdFull: number
  exhale: number
  holdEmpty: number
  cycles: number
}

export const customStore = createStore<{ recipes: CustomRecipe[] }>('custom', { recipes: [] })

export function saveRecipe(recipe: CustomRecipe) {
  customStore.set(({ recipes }) => ({
    recipes: recipes.some((r) => r.id === recipe.id)
      ? recipes.map((r) => (r.id === recipe.id ? recipe : r))
      : [...recipes, recipe],
  }))
}

export function deleteRecipe(id: string) {
  customStore.set(({ recipes }) => ({ recipes: recipes.filter((r) => r.id !== id) }))
  progressStore.set((s) => ({
    favorites: s.favorites.filter((f) => f !== id),
    last: s.last?.practiceId === id ? null : s.last,
  }))
}

export const recipePhases = (r: Omit<CustomRecipe, 'id' | 'title' | 'cycles'>): PhaseSpec[] =>
  (['inhale', 'holdFull', 'exhale', 'holdEmpty'] as const)
    .filter((kind) => r[kind] > 0)
    .map((kind) => ({ kind, seconds: r[kind] }))

const num = (n: number) => String(n).replace('.', ',')

export function recipeToPractice(r: CustomRecipe): Practice {
  const parts = [
    `${num(r.inhale)} вдох`,
    r.holdFull && `${num(r.holdFull)} задержка`,
    `${num(r.exhale)} выдох`,
    r.holdEmpty && `${num(r.holdEmpty)} задержка`,
  ].filter(Boolean)
  return {
    id: r.id,
    category: 'custom',
    title: r.title,
    why: parts.join(', '),
    rhythm: parts.join(', '),
    difficulty: r.holdFull + r.holdEmpty > 12 ? 3 : r.holdFull + r.holdEmpty > 0 ? 2 : 1,
    how: ['Сядь или ляг удобно.', `Дыши в своём ритме: ${parts.join(', ')}.`],
    feel: 'Это твоя практика. Запиши после сессии, что почувствуешь.',
    note: 'Если становится неприятно, вернись к обычному дыханию.',
    plan: { type: 'cycles', options: [r.cycles], initial: r.cycles },
    program: [{ phases: recipePhases(r) }],
  }
}

export function usePractices(): Practice[] {
  const { recipes } = customStore.use()
  return useMemo(() => [...PRACTICES, ...recipes.map(recipeToPractice)], [recipes])
}

export function usePractice(id: string | undefined): Practice | undefined {
  return usePractices().find((p) => p.id === id)
}
