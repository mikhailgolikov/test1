import type { CookingNeed, DishCategory, ProductCategory } from './types'

export const productCategoryLabels: Record<ProductCategory, string> = {
  frozen: 'Замороженный',
  meat: 'Мясной',
  vegetables: 'Овощи',
  greens: 'Зелень',
  spices: 'Специи',
  grains: 'Крупы',
  canned: 'Консервы',
  liquid: 'Жидкость',
  sweets: 'Сладости',
}

export const cookingNeedLabels: Record<CookingNeed, string> = {
  readyToEat: 'Готовый к употреблению',
  semiFinished: 'Полуфабрикат',
  requiresCooking: 'Требует приготовления',
}

export const dishCategoryLabels: Record<DishCategory, string> = {
  dessert: 'Десерт',
  firstCourse: 'Первое',
  secondCourse: 'Второе',
  drink: 'Напиток',
  salad: 'Салат',
  soup: 'Суп',
  snack: 'Перекус',
}
