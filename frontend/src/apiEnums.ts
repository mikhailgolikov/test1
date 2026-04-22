import type { CookingNeed, DishCategory, ProductCategory } from './types'

/** Имена enum как в C# (для query-параметров ASP.NET). */
export const productCategoryApi: Record<ProductCategory, string> = {
  frozen: 'Frozen',
  meat: 'Meat',
  vegetables: 'Vegetables',
  greens: 'Greens',
  spices: 'Spices',
  grains: 'Grains',
  canned: 'Canned',
  liquid: 'Liquid',
  sweets: 'Sweets',
}

export const cookingNeedApi: Record<CookingNeed, string> = {
  readyToEat: 'ReadyToEat',
  semiFinished: 'SemiFinished',
  requiresCooking: 'RequiresCooking',
}

export const dishCategoryApi: Record<DishCategory, string> = {
  dessert: 'Dessert',
  firstCourse: 'FirstCourse',
  secondCourse: 'SecondCourse',
  drink: 'Drink',
  salad: 'Salad',
  soup: 'Soup',
  snack: 'Snack',
}
