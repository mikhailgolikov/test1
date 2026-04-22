import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { dishesApi } from '../api'
import { dishCategoryApi } from '../apiEnums'
import { dishCategoryLabels } from '../labels'
import type { Dish, DishCategory } from '../types'

const dishCats = Object.keys(dishCategoryLabels) as DishCategory[]

export function DishesPage() {
  const [items, setItems] = useState<Dish[]>([])
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  const [q, setQ] = useState('')
  const [category, setCategory] = useState<DishCategory | ''>('')
  const [vegan, setVegan] = useState(false)
  const [glutenFree, setGlutenFree] = useState(false)
  const [sugarFree, setSugarFree] = useState(false)

  const query = useMemo(() => {
    const p = new URLSearchParams()
    if (q.trim()) p.set('q', q.trim())
    if (category) p.set('category', dishCategoryApi[category])
    if (vegan) p.set('vegan', 'true')
    if (glutenFree) p.set('glutenFree', 'true')
    if (sugarFree) p.set('sugarFree', 'true')
    return p
  }, [q, category, vegan, glutenFree, sugarFree])

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    dishesApi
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
    <div className="panel" data-testid="dishes-page">
      <div className="toolbar">
        <label>
          Поиск по названию
          <input
            data-testid="dish-search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Подстрока"
          />
        </label>
        <label>
          Категория блюда
          <select value={category} onChange={(e) => setCategory(e.target.value as DishCategory | '')}>
            <option value="">Все</option>
            {dishCats.map((c) => (
              <option key={c} value={c}>
                {dishCategoryLabels[c]}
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
        <Link to="/dishes/new">
          <button type="button" className="primary">
            Новое блюдо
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
              <th>Ккал/порция</th>
              <th>Б/Ж/У</th>
              <th>Категория</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {items.map((d) => (
              <tr key={d.id}>
                <td>
                  <Link to={`/dishes/${d.id}`}>{d.name}</Link>
                </td>
                <td>{d.caloriesPerPortion.toFixed(1)}</td>
                <td>
                  {d.proteinPerPortion.toFixed(1)} / {d.fatPerPortion.toFixed(1)} / {d.carbsPerPortion.toFixed(1)}
                </td>
                <td>{dishCategoryLabels[d.category]}</td>
                <td className="row-actions">
                  <Link to={`/dishes/${d.id}/edit`}>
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
