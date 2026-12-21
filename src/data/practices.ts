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
  { id: 'float', title: 'Улёт' },
  { id: 'energy', title: 'Энергия' },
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
    plan: { type: 'minutes', options: [1, 3, 5, 10], initial: 3 },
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
    id: 'bee',
    category: 'relax',
    title: 'Гудение пчелы',
    why: 'Вибрация убаюкивает мысли',
    rhythm: '4 вдох, 8 выдох с тихим «ммм»',
    difficulty: 1,
    how: [
      'Сомкни губы, зубы чуть разомкнуты.',
      'Вдохни носом.',
      'Выдыхай с ровным тихим «ммм», чтобы звук отдавался во лбу и губах.',
    ],
    feel: 'Внутри становится гулко и тихо, лицо расслабляется.',
    plan: minutes(5),
    program: [{ phases: [
      { kind: 'inhale', seconds: 4, cue: 'Носом' },
      { kind: 'exhale', seconds: 8, cue: 'Тихое «ммм»' },
    ] }],
  },
  {
    id: 'release',
    category: 'relax',
    title: 'Сожми и отпусти',
    why: 'Снимает зажимы, которых не замечаешь',
    rhythm: '4 вдох, 4 напряжение, 8 выдох',
    difficulty: 1,
    how: [
      'На вдохе мягко напряги часть тела: кулаки, плечи, лицо или ноги.',
      'Подержи напряжение вполсилы.',
      'На выдохе отпусти всё разом и побудь в этом.',
    ],
    feel: 'После каждого выдоха мышцы мягче, чем были до вдоха.',
    plan: minutes(5),
    program: [
      { phases: [{ kind: 'inhale', seconds: 4, cue: 'Сожми кулаки' }, { kind: 'holdFull', seconds: 4, label: 'Держи' }, { kind: 'exhale', seconds: 8, cue: 'Отпусти' }] },
      { phases: [{ kind: 'inhale', seconds: 4, cue: 'Подними плечи' }, { kind: 'holdFull', seconds: 4, label: 'Держи' }, { kind: 'exhale', seconds: 8, cue: 'Урони плечи' }] },
      { phases: [{ kind: 'inhale', seconds: 4, cue: 'Зажмурься' }, { kind: 'holdFull', seconds: 4, label: 'Держи' }, { kind: 'exhale', seconds: 8, cue: 'Разгладь лицо' }] },
      { phases: [{ kind: 'inhale', seconds: 4, cue: 'Напряги ноги' }, { kind: 'holdFull', seconds: 4, label: 'Держи' }, { kind: 'exhale', seconds: 8, cue: 'Отпусти ноги' }] },
    ],
  },
  {
    id: 'ocean',
    category: 'relax',
    title: 'Уджайи',
    why: 'Дыхание с шумом прибоя',
    rhythm: '5 вдох, 7 выдох с лёгким шелестом',
    difficulty: 2,
    how: [
      'Чуть сузь горло, будто запотеваешь стекло, но с закрытым ртом.',
      'Вдох и выдох носом звучат как далёкий прибой.',
      'Слушай этот звук. Если горло устало, дыши обычно.',
    ],
    feel: 'Звук держит внимание, и тело успокаивается следом.',
    plan: minutes(5),
    program: [{ phases: [{ kind: 'inhale', seconds: 5 }, { kind: 'exhale', seconds: 7 }] }],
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
    id: 'descent',
    category: 'sleep',
    title: 'Спуск ко сну',
    why: 'Дыхание само замедляется вместе с тобой',
    rhythm: 'от 3 и 5 секунд до 5,5 и 9',
    difficulty: 1,
    how: [
      'Ляг так, как обычно засыпаешь.',
      'Дыши вместе с орбом: сначала почти обычный темп, потом всё медленнее.',
      'Если темп стал слишком медленным, отпусти его и дыши как хочется.',
    ],
    feel: 'Ты почти не замечаешь, как дыхание становится ночным.',
    plan: minutes(10),
    slowdown: 1.8,
    program: [{ phases: [{ kind: 'inhale', seconds: 3 }, { kind: 'exhale', seconds: 5 }] }],
  },
  {
    id: 'moon',
    category: 'sleep',
    title: 'Лунное дыхание',
    why: 'Вдох через левую ноздрю, тихий вечерний ритм',
    rhythm: '4 вдох слева, 8 выдох справа',
    difficulty: 2,
    how: [
      'Закрой правую ноздрю большим пальцем и вдохни через левую.',
      'Закрой левую безымянным и выдохни через правую.',
      'Каждый круг начинай снова слева.',
    ],
    feel: 'Становится прохладнее и спокойнее, хочется говорить тише.',
    note: 'При заложенном носе выбери другую практику.',
    plan: minutes(5),
    program: [{ phases: [
      { kind: 'inhale', seconds: 4, nostril: 'left', cue: 'Закрой правую ноздрю' },
      { kind: 'exhale', seconds: 8, nostril: 'right', cue: 'Закрой левую ноздрю' },
    ] }],
  },
  {
    id: '7-11',
    category: 'sleep',
    title: '7-11',
    why: 'Очень длинные волны для тех, кто лежит без сна',
    rhythm: '7 вдох, 11 выдох',
    difficulty: 2,
    how: [
      'Ляг на спину или на бок.',
      'Вдыхай животом неторопливо, выдыхай ещё медленнее.',
      'Не хватает воздуха? Начни со «Спуска ко сну».',
    ],
    feel: 'Между вдохами становится много места, тревога отстаёт.',
    plan: minutes(5),
    program: [{ phases: [{ kind: 'inhale', seconds: 7 }, { kind: 'exhale', seconds: 11 }] }],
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
    id: 'triangle',
    category: 'focus',
    title: 'Треугольник',
    why: 'Короткая перезагрузка между делами',
    rhythm: '5 вдох, 5 задержка, 5 выдох',
    difficulty: 1,
    how: [
      'Сядь прямо и поставь стопы на пол.',
      'Вдох, задержка, выдох: три равные стороны.',
      'Мысленно рисуй треугольник, по стороне на фазу.',
    ],
    feel: 'Мысли выстраиваются в линию.',
    plan: minutes(3),
    program: [{ phases: [
      { kind: 'inhale', seconds: 5 }, { kind: 'holdFull', seconds: 5 }, { kind: 'exhale', seconds: 5 },
    ] }],
  },
  {
    id: 'counting',
    category: 'focus',
    title: 'Счёт дыханий',
    why: 'Тренирует внимание, как медитация',
    rhythm: '4 вдох, 5 выдох, счёт до десяти',
    difficulty: 1,
    how: [
      'Дыши спокойно и считай дыхания вместе с экраном, от одного до десяти.',
      'После десяти начни сначала.',
      'Отвлечься нормально: просто вернись к счёту.',
    ],
    feel: 'Замечаешь, куда убегает внимание, и легче его возвращаешь.',
    plan: minutes(5),
    glyph: waves(3, 4, 5, 0),
    program: [{ counted: true, repeat: 10, phases: [
      { kind: 'inhale', seconds: 4 }, { kind: 'exhale', seconds: 5 },
    ] }],
  },
  {
    id: 'cotton',
    category: 'float',
    title: 'Ватное тело',
    why: 'Тело мягкое, тёплое и будто не твоё',
    rhythm: '4 вдох, 2 задержка, 8 выдох',
    difficulty: 1,
    how: [
      'Ляг, укройся и закрой глаза. Рядом ничего срочного.',
      'С каждым выдохом отдавай кровати вес одной части тела.',
      'Не шевелись до конца практики, даже если захочется.',
    ],
    feel: 'Руки и ноги словно набиты ватой, границы тела размываются, звуки уходят дальше.',
    note: 'После практики полежи минуту и вставай медленно.',
    plan: minutes(10),
    program: [{ phases: [
      { kind: 'inhale', seconds: 4 }, { kind: 'holdFull', seconds: 2 }, { kind: 'exhale', seconds: 8 },
    ] }],
    guidance: [
      'Лоб разглаживается',
      'Челюсть повисает',
      'Плечи тонут',
      'Руки набиты тёплой ватой',
      'Пальцы далеко-далеко',
      'Живот мягкий',
      'Ноги тяжёлые, не твои',
      'Кровать держит тебя целиком',
      'Края тела размываются',
      'Ты просто тёплое облако',
    ],
  },
  {
    id: 'dissolve',
    category: 'float',
    title: 'Растворение',
    why: 'Всё медленнее, пока не останется только дыхание',
    rhythm: 'от 4 и 6 секунд до 7 и 10,5',
    difficulty: 2,
    how: [
      'Ляг на спину, ладони вверх.',
      'Следуй за облаком: каждый круг чуть длиннее прошлого.',
      'Если темп тянет воздух, вдохни как обычно и догони позже.',
    ],
    feel: 'Время вязнет, мысли теряют края, кажется, что ты плывёшь.',
    note: 'После практики полежи минуту и вставай медленно.',
    plan: minutes(10),
    slowdown: 1.75,
    program: [{ phases: [{ kind: 'inhale', seconds: 4 }, { kind: 'exhale', seconds: 6 }] }],
    guidance: [
      'Ничего не нужно держать',
      'Мысли проплывают мимо',
      'Звуки уходят вдаль',
      'Тело тёплое и далёкое',
      'Время стало густым',
      'Остаётся только дыхание',
    ],
  },
  {
    id: 'weightless',
    category: 'float',
    title: 'Невесомость',
    why: 'Мягкие паузы, в которых ты висишь',
    rhythm: '5 вдох, 3 задержка, 7 выдох, 3 задержка',
    difficulty: 2,
    how: [
      'Ляг или откинься в кресле с опорой для головы.',
      'На вдохе представь, что тело приподнимается, на задержке зависает.',
      'На выдохе медленно опускайся и замри ещё раз, без усилия.',
    ],
    feel: 'Лёгкое покачивание, будто лежишь на воде. Голова пустая и светлая.',
    note: 'После практики полежи минуту и вставай медленно.',
    plan: minutes(5),
    program: [{ phases: [
      { kind: 'inhale', seconds: 5, cue: 'Поднимаешься' },
      { kind: 'holdFull', seconds: 3, label: 'Паришь' },
      { kind: 'exhale', seconds: 7, cue: 'Опускаешься' },
      { kind: 'holdEmpty', seconds: 3, label: 'Тишина' },
    ] }],
  },
  {
    id: 'haze',
    category: 'float',
    title: 'Дымка',
    why: 'Тихий гул и туман в голове, в хорошем смысле',
    rhythm: '5 вдох, 10 выдох с гудением',
    difficulty: 2,
    how: [
      'Ляг и прикрой уши ладонями или подушкой.',
      'Вдохни носом, выдыхай с очень тихим низким «ммм».',
      'Слушай, как гул заполняет голову. Последние дыхания сделай молча.',
    ],
    feel: 'Гул вытесняет мысли, а в тишине после него всё кажется мягким.',
    note: 'После практики полежи минуту и вставай медленно.',
    plan: minutes(5),
    program: [
      { counted: true, repeat: 4, phases: [
        { kind: 'inhale', seconds: 5 }, { kind: 'exhale', seconds: 10, label: 'Ммм' },
      ] },
      { counted: true, repeat: 2, phases: [
        { kind: 'inhale', seconds: 5 }, { kind: 'exhale', seconds: 10 },
      ] },
    ],
  },
  {
    id: 'tide',
    category: 'float',
    title: 'Тёплый прилив',
    why: 'Волны тепла от макушки до пальцев ног',
    rhythm: '6 вдох, 9 выдох',
    difficulty: 1,
    how: [
      'Ляг удобно, положи руки вдоль тела.',
      'На вдохе тёплая волна поднимается от стоп к голове.',
      'На выдохе она стекает обратно и уносит напряжение.',
    ],
    feel: 'Тепло, мурашки на выдохе, приятная тяжесть.',
    note: 'После практики полежи минуту и вставай медленно.',
    plan: minutes(5),
    program: [{ phases: [
      { kind: 'inhale', seconds: 6, cue: 'Волна поднимается' },
      { kind: 'exhale', seconds: 9, cue: 'Волна уходит' },
    ] }],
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
    id: 'sun',
    category: 'energy',
    title: 'Солнечное дыхание',
    why: 'Мягкая бодрость без встряски',
    rhythm: '5 вдох справа, 5 выдох слева',
    difficulty: 1,
    how: [
      'Сядь прямо. Закрой левую ноздрю и вдохни через правую.',
      'Закрой правую и выдохни через левую.',
      'Каждый круг начинай снова справа.',
    ],
    feel: 'Теплее, светлее, просыпаешься без кофе.',
    note: 'При заложенном носе выбери другую практику.',
    plan: minutes(5),
    program: [{ phases: [
      { kind: 'inhale', seconds: 5, nostril: 'right', cue: 'Закрой левую ноздрю' },
      { kind: 'exhale', seconds: 5, nostril: 'left', cue: 'Закрой правую ноздрю' },
    ] }],
  },
  {
    id: 'bhastrika',
    category: 'energy',
    title: 'Бхастрика',
    why: 'Дыхание кузнечных мехов: жар и ясность',
    rhythm: '15 сильных дыханий, задержка, отдых',
    difficulty: 3,
    how: [
      'Сядь прямо. Вдыхай и выдыхай носом полно и с силой.',
      'После пятнадцати дыханий вдохни и мягко задержи воздух.',
      'Отдохни два спокойных дыхания перед новым кругом.',
    ],
    feel: 'Жар в груди, румянец, бодрость.',
    note: 'Лучше на пустой желудок.',
    plan: minutes(3),
    glyph: [...waves(8, 0.9, 0.9, 0.05), { kind: 'inhale', seconds: 2 }, { kind: 'holdFull', seconds: 8 }],
    program: [
      { counted: true, repeat: 15, phases: [
        { kind: 'inhale', seconds: 1.2 }, { kind: 'exhale', seconds: 1.2 },
      ] },
      { phases: [
        { kind: 'inhale', seconds: 3, cue: 'Глубоко' }, { kind: 'holdFull', seconds: 10 }, { kind: 'exhale', seconds: 5, cue: 'Медленно' },
      ] },
      { repeat: 2, phases: [{ kind: 'inhale', seconds: 4, cue: 'Отдыхай' }, { kind: 'exhale', seconds: 6 }] },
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
  { id: 'float', label: 'Хочу улететь', practiceId: 'cotton' },
  { id: 'energy', label: 'Хочу энергии', practiceId: 'wim-hof' },
]

export const POPULAR = ['cotton', 'coherent', '4-7-8', 'box', 'wim-hof']
