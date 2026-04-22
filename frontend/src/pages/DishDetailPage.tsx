import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { dishesApi } from '../api'
import { dishCategoryLabels } from '../labels'
import type { Dish } from '../types'

function imgSrc(path: string) {
  return path.startsWith('http') ? path : path
}

export function DishDetailPage() {
  const { id } = useParams<{ id: string }>()
  const nav = useNavigate()
  const [d, setD] = useState<Dish | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!id) return
    dishesApi
      .get(id)
      .then(setD)
      .catch((e: Error) => setError(e.message))
  }, [id])

  async function onDelete() {
    if (!id || !d) return
    if (!window.confirm(`Удалить блюдо «${d.name}»?`)) return
    try {
      await dishesApi.remove(id)
      nav('/dishes')
    } catch (e: unknown) {
      alert(e instanceof Error ? e.message : String(e))
    }
  }

  if (error) return <p className="error">{error}</p>
  if (!d) return <p className="muted">Загрузка…</p>

  return (
    <div className="panel">
      <h1>{d.name}</h1>
      <div className="thumbs">
        {d.photoPaths.map((src) => (
          <img key={src} src={imgSrc(src)} alt="" />
        ))}
      </div>
      <p>
        <strong>Размер порции:</strong> {d.servingSizeGrams.toFixed(1)} г
      </p>
      <p>
        <strong>Калорийность порции:</strong> {d.caloriesPerPortion.toFixed(1)} ккал
      </p>
      <p>
        <strong>БЖУ на порцию:</strong> белки {d.proteinPerPortion.toFixed(1)} г, жиры {d.fatPerPortion.toFixed(1)} г,
        углеводы {d.carbsPerPortion.toFixed(1)} г
      </p>
      <p>
        <strong>Категория:</strong> {dishCategoryLabels[d.category]}
      </p>
      <p className="flags">
        <strong>Флаги:</strong>
        {d.isVegan && <span> веган</span>}
        {d.isGlutenFree && <span> без глютена</span>}
        {d.isSugarFree && <span> без сахара</span>}
        {!d.isVegan && !d.isGlutenFree && !d.isSugarFree && <span className="muted"> нет</span>}
      </p>
      <h2>Состав</h2>
      <table>
        <thead>
          <tr>
            <th>Продукт</th>
            <th>Кол-во, г</th>
          </tr>
        </thead>
        <tbody>
          {d.ingredients.map((i) => (
            <tr key={i.productId}>
              <td>{i.productName}</td>
              <td>{i.amountGrams.toFixed(1)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="muted">
        Создано: {new Date(d.createdAt).toLocaleString('ru-RU')}
        {d.updatedAt && <> · Изменено: {new Date(d.updatedAt).toLocaleString('ru-RU')}</>}
      </p>
      <div className="row-actions">
        <Link to={`/dishes/${d.id}/edit`}>
          <button type="button" className="primary">
            Редактировать
          </button>
        </Link>
        <button type="button" className="danger" onClick={onDelete}>
          Удалить
        </button>
        <Link to="/dishes">
          <button type="button">К списку</button>
        </Link>
      </div>
    </div>
  )
}
