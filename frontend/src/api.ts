import type {
  CookingNeed,
  Dish,
  DishCategory,
  DishIngredientInput,
  NutritionPreview,
  Product,
  ProductCategory,
} from './types'

async function parseError(res: Response): Promise<string> {
  try {
    const j = await res.json()
    if (j?.error) return String(j.error)
    if (j?.message) return String(j.message)
    return res.statusText
  } catch {
    return await res.text()
  }
}

export async function apiGet<T>(path: string): Promise<T> {
  const r = await fetch(path)
  if (!r.ok) throw new Error(await parseError(r))
  return r.json() as Promise<T>
}

export async function apiSend<T>(
  path: string,
  method: string,
  body?: unknown,
): Promise<T> {
  const r = await fetch(path, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  })
  if (!r.ok) throw new Error(await parseError(r))
  if (r.status === 204) return undefined as T
  return r.json() as Promise<T>
}

type BackendProductCategory =
  | 'Frozen'
  | 'Meat'
  | 'Vegetables'
  | 'Greens'
  | 'Spices'
  | 'Grains'
  | 'Canned'
  | 'Liquid'
  | 'Sweets'

type BackendCookingNeed = 'ReadyToEat' | 'SemiFinished' | 'RequiresCooking'

type BackendDishCategory =
  | 'Dessert'
  | 'FirstCourse'
  | 'SecondCourse'
  | 'Drink'
  | 'Salad'
  | 'Soup'
  | 'Snack'

type BackendProduct = Omit<Product, 'category' | 'cookingNeed'> & {
  category: BackendProductCategory
  cookingNeed: BackendCookingNeed
}

type BackendDish = Omit<Dish, 'category'> & { category: BackendDishCategory }

const backendToFrontendProductCategory: Record<BackendProductCategory, ProductCategory> = {
  Frozen: 'frozen',
  Meat: 'meat',
  Vegetables: 'vegetables',
  Greens: 'greens',
  Spices: 'spices',
  Grains: 'grains',
  Canned: 'canned',
  Liquid: 'liquid',
  Sweets: 'sweets',
}

const backendToFrontendCookingNeed: Record<BackendCookingNeed, CookingNeed> = {
  ReadyToEat: 'readyToEat',
  SemiFinished: 'semiFinished',
  RequiresCooking: 'requiresCooking',
}

const backendToFrontendDishCategory: Record<BackendDishCategory, DishCategory> = {
  Dessert: 'dessert',
  FirstCourse: 'firstCourse',
  SecondCourse: 'secondCourse',
  Drink: 'drink',
  Salad: 'salad',
  Soup: 'soup',
  Snack: 'snack',
}

function normalizeProduct(raw: BackendProduct): Product {
  return {
    ...raw,
    category: backendToFrontendProductCategory[raw.category],
    cookingNeed: backendToFrontendCookingNeed[raw.cookingNeed],
  }
}

function normalizeDish(raw: BackendDish): Dish {
  return {
    ...raw,
    category: backendToFrontendDishCategory[raw.category],
  }
}

export const productsApi = {
  list: async (q: URLSearchParams) => {
    const items = await apiGet<BackendProduct[]>(`/api/products?${q.toString()}`)
    return items.map(normalizeProduct)
  },
  get: async (id: string) => normalizeProduct(await apiGet<BackendProduct>(`/api/products/${id}`)),
  create: async (body: object) => normalizeProduct(await apiSend<BackendProduct>('/api/products', 'POST', body)),
  update: async (id: string, body: object) =>
    normalizeProduct(await apiSend<BackendProduct>(`/api/products/${id}`, 'PUT', body)),
  remove: async (id: string) => {
    const r = await fetch(`/api/products/${id}`, { method: 'DELETE' })
    if (r.status === 409) {
      const j = (await r.json()) as { error?: string; dishes?: string[] }
      const err = new Error(j.error || 'Конфликт') as Error & { details?: typeof j }
      err.details = j
      throw err
    }
    if (!r.ok) throw new Error(await parseError(r))
  },
}

export const dishesApi = {
  list: async (q: URLSearchParams) => {
    const items = await apiGet<BackendDish[]>(`/api/dishes?${q.toString()}`)
    return items.map(normalizeDish)
  },
  get: async (id: string) => normalizeDish(await apiGet<BackendDish>(`/api/dishes/${id}`)),
  create: async (body: object) => normalizeDish(await apiSend<BackendDish>('/api/dishes', 'POST', body)),
  update: async (id: string, body: object) =>
    normalizeDish(await apiSend<BackendDish>(`/api/dishes/${id}`, 'PUT', body)),
  remove: (id: string) =>
    apiSend<void>(`/api/dishes/${id}`, 'DELETE'),
  previewNutrition: (ingredients: DishIngredientInput[]) =>
    apiSend<NutritionPreview>('/api/dishes/preview-nutrition', 'POST', {
      ingredients,
    }),
}

export async function uploadFile(file: File): Promise<string> {
  const fd = new FormData()
  fd.append('file', file)
  const r = await fetch('/api/files/upload', { method: 'POST', body: fd })
  if (!r.ok) throw new Error(await parseError(r))
  const j = (await r.json()) as { path: string }
  return j.path
}
