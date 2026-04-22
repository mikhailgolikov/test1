import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { productsApi } from '../api'
import { cookingNeedApi, productCategoryApi } from '../apiEnums'
import { cookingNeedLabels, productCategoryLabels } from '../labels'
import type { CookingNeed, Product, ProductCategory } from '../types'

const productCategories = Object.keys(productCategoryLabels) as ProductCategory[]
const cookingNeeds = Object.keys(cookingNeedLabels) as CookingNeed[]

export function ProductsPage() {
  const [items, setItems] = useState<Product[]>([])
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  const [q, setQ] = useState('')
  const [category, setCategory] = useState<ProductCategory | ''>('')
  const [cookingNeed, setCookingNeed] = useState<CookingNeed | ''>('')
  const [vegan, setVegan] = useState(false)
  const [glutenFree, setGlutenFree] = useState(false)
  const [sugarFree, setSugarFree] = useState(false)
  const [sortBy, setSortBy] = useState('name')
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc')

  const query = useMemo(() => {
    const p = new URLSearchParams()
    if (q.trim()) p.set('q', q.trim())
    if (category) p.set('category', productCategoryApi[category])
    if (cookingNeed) p.set('cookingNeed', cookingNeedApi[cookingNeed])
    if (vegan) p.set('vegan', 'true')
    if (glutenFree) p.set('glutenFree', 'true')
    if (sugarFree) p.set('sugarFree', 'true')
    p.set('sortBy', sortBy)
    p.set('sortDir', sortDir)
    return p
  }, [q, category, cookingNeed, vegan, glutenFree, sugarFree, sortBy, sortDir])

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    productsApi
      .list(query)
      .then((data) => {
        if (!cancelled) {
          setItems(data)
          setError(null)
        }
      })
      .catch((e: Error) => {
        if (!cancelled) setError(e.message)
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [query])

  return (
    <div className="panel" data-testid="products-page">
      <div className="toolbar">
        <label>
          Поиск по названию
          <input
            data-testid="product-search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Подстрока"
          />
        </label>
        <label>
          Категория
          <select value={category} onChange={(e) => setCategory(e.target.value as ProductCategory | '')}>
            <option value="">Все</option>
            {productCategories.map((c) => (
              <option key={c} value={c}>
                {productCategoryLabels[c]}
              </option>
            ))}
          </select>
        </label>
        <label>
          Готовность
          <select value={cookingNeed} onChange={(e) => setCookingNeed(e.target.value as CookingNeed | '')}>
            <option value="">Все</option>
            {cookingNeeds.map((c) => (
              <option key={c} value={c}>
                {cookingNeedLabels[c]}
              </option>
            ))}
          </select>
        </label>
        <label className="flags">
          <input type="checkbox" checked={vegan} onChange={(e) => setVegan(e.target.checked)} />
          веган
        </label>
        <label className="flags">
          <input type="checkbox" checked={glutenFree} onChange={(e) => setGlutenFree(e.target.checked)} />
          без глютена
        </label>
        <label className="flags">
          <input type="checkbox" checked={sugarFree} onChange={(e) => setSugarFree(e.target.checked)} />
          без сахара
        </label>
        <label>
          Сортировка
          <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
            <option value="name">Название</option>
            <option value="calories">Калорийность</option>
            <option value="protein">Белки</option>
            <option value="fat">Жиры</option>
            <option value="carbs">Углеводы</option>
          </select>
        </label>
        <label>
          Порядок
          <select value={sortDir} onChange={(e) => setSortDir(e.target.value as 'asc' | 'desc')}>
            <option value="asc">По возрастанию</option>
            <option value="desc">По убыванию</option>
          </select>
        </label>
        <Link to="/products/new">
          <button data-testid="products-new-btn" type="button" className="primary">
            Новый продукт
          </button>
        </Link>
      </div>
      {error && <p className="error">{error}</p>}
      {loading ? (
        <p className="muted">Загрузка…</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Название</th>
              <th>Ккал/100г</th>
              <th>Б/Ж/У</th>
              <th>Категория</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {items.map((p) => (
              <tr key={p.id}>
                <td>
                  <Link to={`/products/${p.id}`}>{p.name}</Link>
                </td>
                <td>{p.caloriesPer100g.toFixed(1)}</td>
                <td>
                  {p.proteinPer100g.toFixed(1)} / {p.fatPer100g.toFixed(1)} / {p.carbsPer100g.toFixed(1)}
                </td>
                <td>{productCategoryLabels[p.category]}</td>
                <td className="row-actions">
                  <Link to={`/products/${p.id}/edit`}>
                    <button type="button">Изменить</button>
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  )
}
