import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { productsApi, uploadFile } from '../api'
import { cookingNeedLabels, productCategoryLabels } from '../labels'
import type { CookingNeed, Product, ProductCategory } from '../types'

const empty: Omit<Product, 'id' | 'createdAt' | 'updatedAt'> = {
  name: '',
  photoPaths: [],
  caloriesPer100g: 0,
  proteinPer100g: 0,
  fatPer100g: 0,
  carbsPer100g: 0,
  composition: null,
  category: 'vegetables',
  cookingNeed: 'readyToEat',
  isVegan: false,
  isGlutenFree: false,
  isSugarFree: false,
}

const productCategories = Object.keys(productCategoryLabels) as ProductCategory[]
const cookingNeeds = Object.keys(cookingNeedLabels) as CookingNeed[]

function imgSrc(path: string) {
  return path.startsWith('http') ? path : path
}

export function ProductEditPage() {
  const { id } = useParams<{ id: string }>()
  const nav = useNavigate()
  const isNew = !id

  const [form, setForm] = useState(empty)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(!isNew)

  useEffect(() => {
    if (isNew) return
    productsApi
      .get(id!)
      .then((p) => {
        setForm({
          name: p.name,
          photoPaths: p.photoPaths,
          caloriesPer100g: p.caloriesPer100g,
          proteinPer100g: p.proteinPer100g,
          fatPer100g: p.fatPer100g,
          carbsPer100g: p.carbsPer100g,
          composition: p.composition,
          category: p.category,
          cookingNeed: p.cookingNeed,
          isVegan: p.isVegan,
          isGlutenFree: p.isGlutenFree,
          isSugarFree: p.isSugarFree,
        })
        setError(null)
      })
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false))
  }, [id, isNew])

  function set<K extends keyof typeof form>(key: K, v: (typeof form)[K]) {
    setForm((f) => ({ ...f, [key]: v }))
  }

  async function onPickPhotos(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files
    if (!files?.length) return
    const next = [...form.photoPaths]
    for (let i = 0; i < files.length && next.length < 5; i++) {
      const path = await uploadFile(files[i])
      next.push(path)
    }
    setForm((f) => ({ ...f, photoPaths: next.slice(0, 5) }))
    e.target.value = ''
  }

  function removePhoto(idx: number) {
    setForm((f) => ({ ...f, photoPaths: f.photoPaths.filter((_, i) => i !== idx) }))
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    const body = {
      name: form.name,
      photoPaths: form.photoPaths,
      caloriesPer100g: form.caloriesPer100g,
      proteinPer100g: form.proteinPer100g,
      fatPer100g: form.fatPer100g,
      carbsPer100g: form.carbsPer100g,
      composition: form.composition,
      category: form.category,
      cookingNeed: form.cookingNeed,
      isVegan: form.isVegan,
      isGlutenFree: form.isGlutenFree,
      isSugarFree: form.isSugarFree,
    }
    try {
      if (isNew) {
        const created = await productsApi.create(body)
        nav(`/products/${created.id}`)
      } else {
        await productsApi.update(id!, body)
        nav(`/products/${id}`)
      }
    } catch (err) {
      setError((err as Error).message)
    }
  }

  if (loading) return <p className="muted">Загрузка…</p>

  return (
    <div className="panel" data-testid="product-edit-page">
      <h1>{isNew ? 'Новый продукт' : 'Редактирование продукта'}</h1>
      <form data-testid="product-form" onSubmit={onSubmit}>
        {error && (
          <p className="error" data-testid="product-form-error">
            {error}
          </p>
        )}
        <div className="grid2">
          <label>
            Название (мин. 2 символа)
            <input
              data-testid="product-name"
              value={form.name}
              onChange={(e) => set('name', e.target.value)}
              required
              minLength={2}
            />
          </label>
          <label>
            Категория
            <select value={form.category} onChange={(e) => set('category', e.target.value as ProductCategory)}>
              {productCategories.map((c) => (
                <option key={c} value={c}>
                  {productCategoryLabels[c]}
                </option>
              ))}
            </select>
          </label>
          <label>
            Готовность
            <select value={form.cookingNeed} onChange={(e) => set('cookingNeed', e.target.value as CookingNeed)}>
              {cookingNeeds.map((c) => (
                <option key={c} value={c}>
                  {cookingNeedLabels[c]}
                </option>
              ))}
            </select>
          </label>
        </div>
        <div className="grid2">
          <label>
            Ккал / 100 г
            <input
              data-testid="product-calories-100"
              type="number"
              step="any"
              min={0}
              value={form.caloriesPer100g}
              onChange={(e) => set('caloriesPer100g', Number(e.target.value))}
              required
            />
          </label>
          <label>
            Белки / 100 г
            <input
              data-testid="product-protein-100"
              type="number"
              step="any"
              min={0}
              max={100}
              value={form.proteinPer100g}
              onChange={(e) => set('proteinPer100g', Number(e.target.value))}
              required
            />
          </label>
          <label>
            Жиры / 100 г
            <input
              data-testid="product-fat-100"
              type="number"
              step="any"
              min={0}
              max={100}
              value={form.fatPer100g}
              onChange={(e) => set('fatPer100g', Number(e.target.value))}
              required
            />
          </label>
          <label>
            Углеводы / 100 г
            <input
              data-testid="product-carbs-100"
              type="number"
              step="any"
              min={0}
              max={100}
              value={form.carbsPer100g}
              onChange={(e) => set('carbsPer100g', Number(e.target.value))}
              required
            />
          </label>
        </div>
        <p className="muted">Сумма БЖУ на 100 г не должна превышать 100 (проверяется на сервере).</p>
        <label>
          Текстовый состав (необязательно)
          <textarea value={form.composition ?? ''} onChange={(e) => set('composition', e.target.value || null)} />
        </label>
        <div className="flags" style={{ marginTop: '0.75rem' }}>
          <label>
            <input type="checkbox" checked={form.isVegan} onChange={(e) => set('isVegan', e.target.checked)} />
            Веган
          </label>
          <label>
            <input
              type="checkbox"
              checked={form.isGlutenFree}
              onChange={(e) => set('isGlutenFree', e.target.checked)}
            />
            Без глютена
          </label>
          <label>
            <input type="checkbox" checked={form.isSugarFree} onChange={(e) => set('isSugarFree', e.target.checked)} />
            Без сахара
          </label>
        </div>
        <div style={{ marginTop: '1rem' }}>
          <strong>Фотографии</strong> (до 5)
          <div className="thumbs" style={{ marginTop: '0.35rem' }}>
            {form.photoPaths.map((p, idx) => (
              <span key={p} style={{ position: 'relative' }}>
                <img src={imgSrc(p)} alt="" />
                <button type="button" onClick={() => removePhoto(idx)} style={{ marginLeft: '0.25rem' }}>
                  ×
                </button>
              </span>
            ))}
          </div>
          {form.photoPaths.length < 5 && (
            <label style={{ marginTop: '0.5rem', display: 'block' }}>
              Добавить файлы
              <input type="file" accept="image/*" multiple onChange={onPickPhotos} />
            </label>
          )}
        </div>
        <div className="row-actions" style={{ marginTop: '1rem' }}>
          <button data-testid="product-submit" type="submit" className="primary">
            Сохранить
          </button>
          <Link to={isNew ? '/products' : `/products/${id}`}>
            <button type="button">Отмена</button>
          </Link>
        </div>
      </form>
    </div>
  )
}
