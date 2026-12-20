/** Общая кривая дыхания: ею пользуются и орб, и звук, поэтому они не расходятся. */
export const easeBreath = (t: number) => 0.5 - Math.cos(Math.PI * Math.min(1, Math.max(0, t))) / 2

/** Выдох чуть быстрее в начале и с длинным мягким хвостом. */
export const levelAt = (from: number, to: number, progress: number) =>
  from + (to - from) * easeBreath(to < from ? progress ** 0.85 : progress)
