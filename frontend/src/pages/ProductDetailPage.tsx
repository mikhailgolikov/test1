import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { productsApi } from '../api'
import { cookingNeedLabels, productCategoryLabels } from '../labels'
import type { Product } from '../types'

function imgSrc(path: string) {
  if (path.startsWith('http')) return path
  return path
}

export function ProductDetailPage() {
  const { id } = useParams<{ id: string }>()
  const nav = useNavigate()
  const [p, setP] = useState<Product | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!id) return
    productsApi
      .get(id)
      .then(setP)
      .catch((e: Error) => setError(e.message))
  }, [id])

  async function onDelete() {
    if (!id || !p) return
    if (!window.confirm(`Удалить продукт «${p.name}»?`)) return
    try {
      await productsApi.remove(id)
      nav('/products')
    } catch (e) {
      const err = e as Error & { details?: { dishes?: string[] } }
      const extra = err.details?.dishes?.length
        ? `\nБлюда: ${err.details.dishes.join(', ')}`
        : ''
      alert(`${err.message}${extra}`)
    }
  }

  if (error) return <p className="error">{error}</p>
  if (!p) return <p className="muted">Загрузка…</p>

  return (
    <div className="panel" data-testid="product-detail-page">
      <h1 data-testid="product-detail-title">{p.name}</h1>
      <div className="thumbs">
        {p.photoPaths.map((src) => (
          <img key={src} src={imgSrc(src)} alt="" />
        ))}
      </div>
      <p>
        <strong>Калорийность:</strong> {p.caloriesPer100g.toFixed(1)} ккал / 100 г
      </p>
      <p>
        <strong>БЖУ на 100 г:</strong> белки {p.proteinPer100g.toFixed(1)} г, жиры {p.fatPer100g.toFixed(1)} г,
        углеводы {p.carbsPer100g.toFixed(1)} г
      </p>
      <p>
        <strong>Категория:</strong> {productCategoryLabels[p.category]}
      </p>
      <p>
        <strong>Готовность:</strong> {cookingNeedLabels[p.cookingNeed]}
      </p>
      <p className="flags">
        <strong>Флаги:</strong>
        {p.isVegan && <span> веган</span>}
        {p.isGlutenFree && <span> без глютена</span>}
        {p.isSugarFree && <span> без сахара</span>}
        {!p.isVegan && !p.isGlutenFree && !p.isSugarFree && <span className="muted"> нет</span>}
      </p>
      {p.composition && (
        <p>
          <strong>Состав (текст):</strong> {p.composition}
        </p>
      )}
      <p className="muted">
        Создано: {new Date(p.createdAt).toLocaleString('ru-RU')}
        {p.updatedAt && <> · Изменено: {new Date(p.updatedAt).toLocaleString('ru-RU')}</>}
      </p>
      <div className="row-actions">
        <Link to={`/products/${p.id}/edit`}>
          <button type="button" className="primary">
            Редактировать
          </button>
        </Link>
        <button type="button" className="danger" onClick={onDelete}>
          Удалить
        </button>
        <Link to="/products">
          <button type="button">К списку</button>
        </Link>
      </div>
    </div>
  )
}
