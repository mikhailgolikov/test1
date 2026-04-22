export type ProductCategory =
  | 'frozen'
  | 'meat'
  | 'vegetables'
  | 'greens'
  | 'spices'
  | 'grains'
  | 'canned'
  | 'liquid'
  | 'sweets'

export type CookingNeed = 'readyToEat' | 'semiFinished' | 'requiresCooking'

export type DishCategory =
  | 'dessert'
  | 'firstCourse'
  | 'secondCourse'
  | 'drink'
  | 'salad'
  | 'soup'
  | 'snack'

export interface Product {
  id: string
  name: string
  photoPaths: string[]
  caloriesPer100g: number
  proteinPer100g: number
  fatPer100g: number
  carbsPer100g: number
  composition: string | null
  category: ProductCategory
  cookingNeed: CookingNeed
  isVegan: boolean
  isGlutenFree: boolean
  isSugarFree: boolean
  createdAt: string
  updatedAt: string | null
}

export interface DishIngredientResponse {
  productId: string
  productName: string
  amountGrams: number
}

export interface Dish {
  id: string
  name: string
  photoPaths: string[]
  caloriesPerPortion: number
  proteinPerPortion: number
  fatPerPortion: number
  carbsPerPortion: number
  servingSizeGrams: number
  category: DishCategory
  isVegan: boolean
  isGlutenFree: boolean
  isSugarFree: boolean
  ingredients: DishIngredientResponse[]
  createdAt: string
  updatedAt: string | null
}

export interface DishIngredientInput {
  productId: string
  amountGrams: number
}

export interface NutritionPreview {
  caloriesPerPortion: number
  proteinPerPortion: number
  fatPerPortion: number
  carbsPerPortion: number
  canSetVegan: boolean
  canSetGlutenFree: boolean
  canSetSugarFree: boolean
}
