import type { DishCategory } from './types'

const MACROS: { token: string; category: DishCategory }[] = [
  { token: '!десерт', category: 'dessert' },
  { token: '!первое', category: 'firstCourse' },
  { token: '!второе', category: 'secondCourse' },
  { token: '!напиток', category: 'drink' },
  { token: '!салат', category: 'salad' },
  { token: '!суп', category: 'soup' },
  { token: '!перекус', category: 'snack' },
]

/** Первый макрос слева направо (минимальный индекс). */
export function getMacroCategory(name: string): DishCategory | null {
  let best = Number.MAX_SAFE_INTEGER
  let cat: DishCategory | null = null

  for (const { token, category } of MACROS) {
    const idx = name.toLowerCase().indexOf(token.toLowerCase())
    if (idx >= 0 && idx < best) {
      best = idx
      cat = category
    }
  }
  return cat
}
