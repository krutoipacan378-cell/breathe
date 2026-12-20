import type { PhaseSpec } from '../engine/types'
import type { Category, Practice } from './types'

const waves = (count: number, inhale: number, exhale: number, low = 0.1, high = 1): PhaseSpec[] =>
  Array.from({ length: count }, (): PhaseSpec[] => [
    { kind: 'inhale', seconds: inhale, to: high },
    { kind: 'exhale', seconds: exhale, to: low },
  ]).flat()

/**
 * Все практики приложения. Чтобы добавить новую, допиши объект в массив:
 * экран, звук, рисунок дыхания и статистика соберутся сами.
 */
export const CATEGORIES: Category[] = [
  { id: 'relax', title: 'Расслабление' },
  { id: 'sleep', title: 'Сон' },
  { id: 'focus', title: 'Концентрация' },
  { id: 'energy', title: 'Энергия и улёт' },
]

const minutes = (initial: number) => ({ type: 'minutes' as const, options: [3, 5, 10, 15], initial })

export const PRACTICES: Practice[] = [
  {
    id: 'coherent',
    category: 'relax',
    title: 'Когерентное дыхание',
    why: 'Ровный ритм, который успокаивает сердце',
    rhythm: '5,5 вдох, 5,5 выдох',
    difficulty: 1,
    how: [
      'Сядь удобно и расслабь плечи.',
      'Дыши носом: вдох и выдох одинаковой длины.',
      'Пусть воздух идёт мягко, без усилия и пауз.',
    ],
    feel: 'Через пару минут пульс выравнивается, тело тяжелеет, а мысли идут медленнее.',
    plan: minutes(5),
    program: [{ phases: [{ kind: 'inhale', seconds: 5.5 }, { kind: 'exhale', seconds: 5.5 }] }],
  },
  {
    id: 'sigh',
    category: 'relax',
    title: 'Физиологический вздох',
    why: 'Быстро снимает стресс',
    rhythm: 'двойной вдох, длинный выдох',
    difficulty: 1,
    how: [
      'Вдохни носом почти до конца.',
      'Сразу добери ещё немного воздуха вторым коротким вдохом.',
      'Медленно выдохни ртом, пока лёгкие не опустеют.',
    ],
    feel: 'Плечи опускаются сами, внутри становится просторнее. Часто хватает нескольких повторов.',
    plan: minutes(3),
    program: [
      {
        phases: [
          { kind: 'inhale', seconds: 2.5, to: 0.82, cue: 'Носом' },
          { kind: 'inhale', seconds: 1.5, to: 1, label: 'Ещё вдох', cue: 'Добери воздух' },
          { kind: 'exhale', seconds: 7, cue: 'Медленно, ртом' },
        ],
      },
    ],
  },
  {
    id: 'long-exhale',
    category: 'relax',
    title: 'Удлинённый выдох',
    why: 'Отпускает напряжение после трудного дня',
    rhythm: '4 вдох, 8 выдох',
    difficulty: 1,
    how: [
      'Вдохни носом на четыре счёта.',
      'Выдыхай вдвое дольше, будто дуешь на свечу и не хочешь её погасить.',
      'Если восьми секунд много, выдыхай тише, а не сильнее.',
    ],
    feel: 'С каждым выдохом тело чуть мягче, хочется закрыть глаза.',
    plan: minutes(5),
    program: [{ phases: [{ kind: 'inhale', seconds: 4 }, { kind: 'exhale', seconds: 8 }] }],
  },
  {
    id: '4-7-8',
    category: 'sleep',
    title: '4-7-8',
    why: 'Помогает отпустить день и заснуть',
    rhythm: '4 вдох, 7 задержка, 8 выдох',
    difficulty: 2,
    how: [
      'Ляг и прижми кончик языка к нёбу за верхними зубами.',
      'Вдохни носом, задержи дыхание без напряжения.',
      'Выдохни ртом с тихим шелестом.',
    ],
    feel: 'Может слегка закружиться голова, потом приходит сонная тяжесть.',
    note: 'В первый раз хватит трёх минут.',
    plan: minutes(3),
    program: [
      {
        phases: [
          { kind: 'inhale', seconds: 4 },
          { kind: 'holdFull', seconds: 7 },
          { kind: 'exhale', seconds: 8 },
        ],
      },
    ],
  },
  {
    id: 'belly',
    category: 'sleep',
    title: 'Дыхание животом',
    why: 'Медленно ведёт тебя в сон',
    rhythm: '5 вдох, 7 выдох',
    difficulty: 1,
    how: [
      'Ляг на спину, одну ладонь положи на живот, другую на грудь.',
      'На вдохе живот мягко поднимается, грудь почти неподвижна.',
      'Следуй за подсказками на экране или просто закрой глаза и слушай звук.',
    ],
    feel: 'Дыхание опускается ниже, руки и ноги теплеют, мысли отстают.',
    plan: minutes(10),
    program: [{ phases: [{ kind: 'inhale', seconds: 5 }, { kind: 'exhale', seconds: 7 }] }],
    guidance: [
      'Почувствуй ладонь на животе',
      'Живот поднимается, грудь спокойна',
      'Отпусти челюсть и лоб',
      'Плечи тяжелеют',
      'Выдох сам находит дорогу',
      'Руки тёплые и тяжёлые',
      'Ноги становятся мягкими',
      'Больше ничего не нужно делать',
    ],
  },
  {
    id: 'box',
    category: 'focus',
    title: 'Квадратное дыхание',
    why: 'Собирает внимание и держит ровным под давлением',
    rhythm: '4 вдох, 4 задержка, 4 выдох, 4 задержка',
    difficulty: 2,
    how: [
      'Сядь прямо, стопы на полу.',
      'Вдох, задержка, выдох, задержка: каждая часть по четыре секунды.',
      'На задержках не зажимай горло, просто остановись.',
    ],
    feel: 'Шум в голове стихает, остаётся ясность и спокойная собранность.',
    plan: minutes(5),
    program: [
      {
        phases: [
          { kind: 'inhale', seconds: 4 },
          { kind: 'holdFull', seconds: 4 },
          { kind: 'exhale', seconds: 4 },
          { kind: 'holdEmpty', seconds: 4 },
        ],
      },
    ],
  },
  {
    id: 'nadi',
    category: 'focus',
    title: 'Нади Шодхана',
    why: 'Дыхание ноздрями по очереди: уравновешивает и проясняет',
    rhythm: '4 вдох, 6 выдох, со сменой ноздри',
    difficulty: 2,
    how: [
      'Большим пальцем правой руки закрывай правую ноздрю, безымянным левую.',
      'Вдохни через левую, выдохни через правую.',
      'Вдохни через правую, выдохни через левую. Экран подскажет, какую закрыть.',
    ],
    feel: 'Голова становится светлее, внимание не скачет.',
    note: 'При заложенном носе выбери другую практику.',
    plan: minutes(5),
    program: [
      {
        phases: [
          { kind: 'inhale', seconds: 4, nostril: 'left', cue: 'Закрой правую ноздрю' },
          { kind: 'exhale', seconds: 6, nostril: 'right', cue: 'Закрой левую ноздрю' },
          { kind: 'inhale', seconds: 4, nostril: 'right', cue: 'Левая ещё закрыта' },
          { kind: 'exhale', seconds: 6, nostril: 'left', cue: 'Закрой правую ноздрю' },
        ],
      },
    ],
  },
  {
    id: '4-4-6',
    category: 'focus',
    title: '4-4-6',
    why: 'Настраивает перед учёбой и работой',
    rhythm: '4 вдох, 4 задержка, 6 выдох',
    difficulty: 1,
    how: [
      'Убери телефон экраном вниз, как только запомнишь ритм.',
      'Вдохни носом, коротко задержи дыхание, выдохни чуть длиннее.',
      'На последнем выдохе выбери одно дело, с которого начнёшь.',
    ],
    feel: 'Спокойно и бодро одновременно: легко взяться за дело.',
    plan: minutes(3),
    program: [
      {
        phases: [
          { kind: 'inhale', seconds: 4 },
          { kind: 'holdFull', seconds: 4 },
          { kind: 'exhale', seconds: 6 },
        ],
      },
    ],
  },
  {
    id: 'wim-hof',
    category: 'energy',
    title: 'Метод Вима Хофа',
    why: 'Лёгкая голова, тепло и покалывание во всём теле',
    rhythm: 'глубокие вдохи, долгая задержка, восстановление',
    difficulty: 3,
    how: [
      'Ляг или сядь. Делай глубокие вдохи, а выдох просто отпускай.',
      'После серии выдохни и не дыши, пока не захочется. Затем коснись экрана.',
      'Вдохни полностью и держи 15 секунд. Это один раунд из трёх.',
    ],
    feel: 'Покалывание в пальцах, звон тишины, яркость вокруг. На задержке бывает очень спокойно.',
    note: 'Не терпи через силу: вдохни, как только захочется.',
    plan: { type: 'breaths', options: [30, 35, 40], initial: 30, rounds: 3 },
    glyph: [
      ...waves(5, 0.9, 0.9, 0),
      { kind: 'holdEmpty', seconds: 8 },
      { kind: 'inhale', seconds: 2 },
      { kind: 'holdFull', seconds: 5 },
    ],
    program: [
      {
        counted: true,
        repeat: 'amount',
        phases: [
          { kind: 'inhale', seconds: 1.8 },
          { kind: 'exhale', seconds: 1.5, to: 0.12 },
        ],
      },
      {
        phases: [
          { kind: 'exhale', seconds: 3, cue: 'Отпусти весь воздух' },
          { kind: 'holdEmpty', seconds: 75, open: true, cue: 'Захочется вдохнуть, коснись экрана' },
        ],
      },
      {
        phases: [
          { kind: 'inhale', seconds: 3, cue: 'Полный вдох' },
          { kind: 'holdFull', seconds: 15 },
          { kind: 'exhale', seconds: 4, cue: 'Отпусти' },
        ],
      },
    ],
  },
  {
    id: 'kapalabhati',
    category: 'energy',
    title: 'Капалабхати',
    why: 'Короткие активные выдохи, которые будят лучше кофе',
    rhythm: '30 активных выдохов, задержка, отдых',
    difficulty: 3,
    how: [
      'Сядь прямо. Выдыхай носом коротко и резко, подтягивая живот.',
      'Вдох случается сам, не делай его специально.',
      'После тридцати выдохов вдохни глубоко, задержи дыхание и отдохни.',
    ],
    feel: 'Тепло в животе, прохлада в носу, ясная звенящая голова.',
    note: 'Лучше на пустой желудок.',
    glyph: [
      ...waves(13, 0.65, 0.35, 0.2, 0.6),
      { kind: 'inhale', seconds: 3 },
      { kind: 'holdFull', seconds: 8 },
    ],
    plan: minutes(3),
    program: [
      {
        counted: true,
        rapid: true,
        repeat: 30,
        label: 'Активные выдохи',
        phases: [
          { kind: 'exhale', seconds: 0.35, to: 0.38 },
          { kind: 'inhale', seconds: 0.65, to: 0.53 },
        ],
      },
      {
        phases: [
          { kind: 'inhale', seconds: 3, cue: 'Глубоко' },
          { kind: 'holdFull', seconds: 10 },
          { kind: 'exhale', seconds: 5, cue: 'Медленно' },
        ],
      },
      { phases: [{ kind: 'inhale', seconds: 5, cue: 'Отдыхай' }, { kind: 'exhale', seconds: 7 }] },
    ],
  },
  {
    id: 'tummo',
    category: 'energy',
    title: 'Тумо',
    why: 'Разжигает внутреннее тепло',
    rhythm: '15 мощных вдохов, две задержки',
    difficulty: 3,
    how: [
      'Сядь и представь огонёк чуть ниже пупка.',
      'Сделай пятнадцать глубоких вдохов: каждый раздувает огонь.',
      'Задержи дыхание на вдохе, медленно выдохни и замри ещё раз.',
    ],
    feel: 'Волна тепла по спине и груди, лёгкость, иногда мурашки.',
    note: 'Упрощённый вариант по мотивам тибетской практики.',
    glyph: [
      ...waves(6, 0.8, 0.8),
      { kind: 'inhale', seconds: 1.4 },
      { kind: 'holdFull', seconds: 7 },
      { kind: 'exhale', seconds: 3 },
      { kind: 'holdEmpty', seconds: 3 },
    ],
    plan: minutes(5),
    program: [
      {
        counted: true,
        repeat: 15,
        phases: [
          { kind: 'inhale', seconds: 2 },
          { kind: 'exhale', seconds: 2, to: 0.1 },
        ],
      },
      {
        phases: [
          { kind: 'inhale', seconds: 3, cue: 'Полный вдох' },
          { kind: 'holdFull', seconds: 15, cue: 'Тепло собирается в животе' },
          { kind: 'exhale', seconds: 4 },
          { kind: 'holdEmpty', seconds: 8, cue: 'Тепло расходится по телу' },
        ],
      },
    ],
  },
]

export interface Mood {
  id: string
  label: string
  practiceId: string
}

export const MOODS: Mood[] = [
  { id: 'calm', label: 'Хочу успокоиться', practiceId: 'sigh' },
  { id: 'focus', label: 'Нужен фокус', practiceId: 'box' },
  { id: 'sleep', label: 'Не могу уснуть', practiceId: '4-7-8' },
  { id: 'energy', label: 'Хочу энергии / улететь', practiceId: 'wim-hof' },
]

export const POPULAR = ['coherent', '4-7-8', 'box', 'wim-hof']
