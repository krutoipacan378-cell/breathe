import type { CategoryId } from './types'

export interface CourseDay {
  practiceId: string
  /** Минуты или число вдохов, как в выборе на экране практики. */
  amount: number
  /** Одна фраза: зачем этот день. */
  note: string
}

export interface Course {
  id: string
  category: Exclude<CategoryId, 'custom'>
  title: string
  why: string
  days: CourseDay[]
}

/** Курсы: по одной практике в день, от простого к глубокому. */
export const COURSES: Course[] = [
  {
    id: 'calm-7',
    category: 'relax',
    title: '7 дней спокойствия',
    why: 'Неделя, после которой проще не заводиться',
    days: [
      { practiceId: 'coherent', amount: 3, note: 'Найди ровный ритм' },
      { practiceId: 'long-exhale', amount: 5, note: 'Выдох длиннее вдоха' },
      { practiceId: 'sigh', amount: 3, note: 'Быстрая кнопка сброса' },
      { practiceId: 'bee', amount: 5, note: 'Звук, который успокаивает' },
      { practiceId: 'release', amount: 5, note: 'Найди скрытые зажимы' },
      { practiceId: 'ocean', amount: 5, note: 'Дыхание с шумом прибоя' },
      { practiceId: 'coherent', amount: 10, note: 'Десять минут тишины' },
    ],
  },
  {
    id: 'sleep-7',
    category: 'sleep',
    title: 'Неделя хорошего сна',
    why: 'Каждый вечер одна практика прямо в кровати',
    days: [
      { practiceId: '4-7-8', amount: 3, note: 'Короткий ключ ко сну' },
      { practiceId: 'belly', amount: 10, note: 'Дыхание опускается ниже' },
      { practiceId: 'moon', amount: 5, note: 'Тихий вечерний ритм' },
      { practiceId: 'descent', amount: 10, note: 'Дыхание замедляется само' },
      { practiceId: '7-11', amount: 5, note: 'Длинные волны' },
      { practiceId: '4-7-8', amount: 5, note: 'Чуть дольше, чем в первый день' },
      { practiceId: 'descent', amount: 15, note: 'Засыпай, не досмотрев' },
    ],
  },
  {
    id: 'float-5',
    category: 'float',
    title: 'Путь в облака',
    why: 'Пять вечеров, чтобы научиться становиться ватным',
    days: [
      { practiceId: 'tide', amount: 5, note: 'Тёплые волны по телу' },
      { practiceId: 'cotton', amount: 10, note: 'Руки и ноги из ваты' },
      { practiceId: 'weightless', amount: 5, note: 'Повисеть в паузе' },
      { practiceId: 'haze', amount: 5, note: 'Гул вместо мыслей' },
      { practiceId: 'dissolve', amount: 15, note: 'Раствориться целиком' },
    ],
  },
  {
    id: 'focus-5',
    category: 'focus',
    title: 'Ясная голова',
    why: 'Пять дней перед учёбой или работой',
    days: [
      { practiceId: '4-4-6', amount: 3, note: 'Настройка перед делом' },
      { practiceId: 'box', amount: 5, note: 'Ровно под давлением' },
      { practiceId: 'triangle', amount: 5, note: 'Короткая перезагрузка' },
      { practiceId: 'nadi', amount: 5, note: 'Равновесие двух сторон' },
      { practiceId: 'counting', amount: 10, note: 'Внимание как мышца' },
    ],
  },
  {
    id: 'fire-5',
    category: 'energy',
    title: 'Внутренний огонь',
    why: 'От мягкой бодрости до Вима Хофа',
    days: [
      { practiceId: 'sun', amount: 5, note: 'Мягкое пробуждение' },
      { practiceId: 'bhastrika', amount: 3, note: 'Меха разжигают жар' },
      { practiceId: 'kapalabhati', amount: 3, note: 'Активные выдохи' },
      { practiceId: 'tummo', amount: 5, note: 'Тепло изнутри' },
      { practiceId: 'wim-hof', amount: 30, note: 'Три раунда с задержками' },
    ],
  },
]

export const findCourse = (id: string | null | undefined) => COURSES.find((c) => c.id === id)
