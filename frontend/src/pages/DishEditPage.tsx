import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { dishesApi, productsApi, uploadFile } from '../api'
import { dishCategoryLabels } from '../labels'
import { getMacroCategory } from '../macros'
import type { Dish, DishCategory, DishIngredientInput, Product } from '../types'

const dishCats = Object.keys(dishCategoryLabels) as DishCategory[]

function imgSrc(path: string) {
  return path.startsWith('http') ? path : path
}

export function DishEditPage() {
  const { id } = useParams<{ id: string }>()
  const nav = useNavigate()
  const isNew = !id

  const [name, setName] = useState('')
  const [photoPaths, setPhotoPaths] = useState<string[]>([])
  const [servingSizeGrams, setServingSizeGrams] = useState(100)
  const [category, setCategory] = useState<DishCategory>('dessert')
  const [categoryManual, setCategoryManual] = useState(false)

  const [lines, setLines] = useState<DishIngredientInput[]>([{ productId: '', amountGrams: 50 }])

  const [caloriesPerPortion, setCaloriesPerPortion] = useState(0)
  const [proteinPerPortion, setProteinPerPortion] = useState(0)
  const [fatPerPortion, setFatPerPortion] = useState(0)
  const [carbsPerPortion, setCarbsPerPortion] = useState(0)

  const [isVegan, setIsVegan] = useState(false)
  const [isGlutenFree, setIsGlutenFree] = useState(false)
  const [isSugarFree, setIsSugarFree] = useState(false)

  const [canVegan, setCanVegan] = useState(false)
  const [canGluten, setCanGluten] = useState(false)
  const [canSugar, setCanSugar] = useState(false)

  const [products, setProducts] = useState<Product[]>([])
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(!isNew)
  /** После загрузки с сервера не перетираем КБЖУ превью, пока пользователь не меняет состав. */
  const [compositionTouched, setCompositionTouched] = useState(isNew)

  const previewTimer = useRef<number | undefined>(undefined)

  useEffect(() => {
    productsApi
      .list(new URLSearchParams())
      .then(setProducts)
      .catch(() => {})
  }, [])

  useEffect(() => {
    if (isNew) return
    dishesApi
      .get(id!)
      .then((d: Dish) => {
        setName(d.name)
        setPhotoPaths(d.photoPaths)
        setServingSizeGrams(d.servingSizeGrams)
        setCategory(d.category)
        // Категория из поля формы имеет приоритет над макросом только если пользователь менял её вручную.
        // При загрузке существующего блюда не блокируем работу макросов при последующем редактировании названия.
        setCategoryManual(false)
        setLines(
          d.ingredients.length
            ? d.ingredients.map((i) => ({ productId: i.productId, amountGrams: i.amountGrams }))
            : [{ productId: '', amountGrams: 50 }],
        )
        setCaloriesPerPortion(d.caloriesPerPortion)
        setProteinPerPortion(d.proteinPerPortion)
        setFatPerPortion(d.fatPerPortion)
        setCarbsPerPortion(d.carbsPerPortion)
        setIsVegan(d.isVegan)
        setIsGlutenFree(d.isGlutenFree)
        setIsSugarFree(d.isSugarFree)
        setCompositionTouched(false)
        setError(null)
        const ing = d.ingredients.map((i) => ({
          productId: i.productId,
          amountGrams: i.amountGrams,
        }))
        if (ing.length > 0) {
          dishesApi.previewNutrition(ing).then((p) => {
            setCanVegan(p.canSetVegan)
            setCanGluten(p.canSetGlutenFree)
            setCanSugar(p.canSetSugarFree)
          })
        }
      })
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false))
  }, [id, isNew])

  useEffect(() => {
    if (categoryManual) return
    const m = getMacroCategory(name)
    if (m) setCategory(m)
  }, [name, categoryManual])

  useEffect(() => {
    if (!compositionTouched && !isNew) return
    const valid = lines.filter((l) => l.productId && l.amountGrams > 0)
    if (valid.length < 1) {
      setCanVegan(false)
      setCanGluten(false)
      setCanSugar(false)
      return
    }
    window.clearTimeout(previewTimer.current)
    previewTimer.current = window.setTimeout(() => {
      dishesApi
        .previewNutrition(valid)
        .then((p) => {
          setCaloriesPerPortion(p.caloriesPerPortion)
          setProteinPerPortion(p.proteinPerPortion)
          setFatPerPortion(p.fatPerPortion)
          setCarbsPerPortion(p.carbsPerPortion)
          setCanVegan(p.canSetVegan)
          setCanGluten(p.canSetGlutenFree)
          setCanSugar(p.canSetSugarFree)
          setIsVegan((v) => (p.canSetVegan ? v : false))
          setIsGlutenFree((v) => (p.canSetGlutenFree ? v : false))
          setIsSugarFree((v) => (p.canSetSugarFree ? v : false))
        })
        .catch(() => {})
    }, 250)
    return () => window.clearTimeout(previewTimer.current)
  }, [lines, compositionTouched, isNew])

  function setLine(i: number, patch: Partial<DishIngredientInput>) {
    setCompositionTouched(true)
    setLines((prev) => prev.map((row, idx) => (idx === i ? { ...row, ...patch } : row)))
  }

  function addLine() {
    setCompositionTouched(true)
    setLines((prev) => [...prev, { productId: '', amountGrams: 50 }])
  }

  function removeLine(i: number) {
    setCompositionTouched(true)
    setLines((prev) => (prev.length <= 1 ? prev : prev.filter((_, idx) => idx !== i)))
  }

  async function onPickPhotos(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files
    if (!files?.length) return
    const next = [...photoPaths]
    for (let i = 0; i < files.length && next.length < 5; i++) {
      next.push(await uploadFile(files[i]))
    }
    setPhotoPaths(next.slice(0, 5))
    e.target.value = ''
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    const valid = lines.filter((l) => l.productId && l.amountGrams > 0)
    if (valid.length < 1) {
      setError('Добавьте минимум один продукт в состав.')
      return
    }
    const body = {
      name,
      photoPaths,
      caloriesPerPortion,
      proteinPerPortion,
      fatPerPortion,
      carbsPerPortion,
      servingSizeGrams,
      category,
      isVegan,
      isGlutenFree,
      isSugarFree,
      ingredients: valid,
    }
    try {
      if (isNew) {
        const created = await dishesApi.create(body)
        nav(`/dishes/${created.id}`)
      } else {
        await dishesApi.update(id!, body)
        nav(`/dishes/${id}`)
      }
    } catch (err) {
      setError((err as Error).message)
    }
  }

  if (loading) return <p className="muted">Загрузка…</p>

  return (
    <div className="panel">
      <h1>{isNew ? 'Новое блюдо' : 'Редактирование блюда'}</h1>
      <p className="muted">
        В названии можно указать макрос категории: !десерт, !первое, !второе, !напиток, !салат, !суп, !перекус. Учитывается
        первый слева; категория из поля ниже имеет приоритет. Макрос будет удалён при сохранении.
      </p>
      <form onSubmit={onSubmit}>
        {error && <p className="error">{error}</p>}
        <div className="grid2">
          <label>
            Название
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              minLength={2}
            />
          </label>
          <label>
            Категория блюда
            <select
              value={category}
              onChange={(e) => {
                setCategoryManual(true)
                setCategory(e.target.value as DishCategory)
              }}
            >
              {dishCats.map((c) => (
                <option key={c} value={c}>
                  {dishCategoryLabels[c]}
                </option>
              ))}
            </select>
          </label>
          <label>
            Размер порции, г (&gt; 0)
            <input
              type="number"
              step="any"
              min={0.0001}
              value={servingSizeGrams}
              onChange={(e) => setServingSizeGrams(Number(e.target.value))}
              required
            />
          </label>
        </div>

        <h2>Состав</h2>
        <table>
          <thead>
            <tr>
              <th>Продукт</th>
              <th>Кол-во, г</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {lines.map((line, idx) => (
              <tr key={idx}>
                <td>
                  <select
                    value={line.productId}
                    onChange={(e) => setLine(idx, { productId: e.target.value })}
                    required={idx === 0}
                  >
                    <option value="">— выберите —</option>
                    {products.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </td>
                <td>
                  <input
                    type="number"
                    step="any"
                    min={0.0001}
                    value={line.amountGrams}
                    onChange={(e) => setLine(idx, { amountGrams: Number(e.target.value) })}
                  />
                </td>
                <td>
                  <button type="button" onClick={() => removeLine(idx)}>
                    Удалить
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <button type="button" onClick={addLine}>
          Добавить продукт
        </button>

        <h2>КБЖУ на порцию</h2>
        <p className="muted">
          Значения пересчитываются при изменении состава (черновые). Можно скорректировать вручную.
        </p>
        <div className="grid2">
          <label>
            Ккал / порция
            <input
              type="number"
              step="any"
              min={0}
              value={caloriesPerPortion}
              onChange={(e) => setCaloriesPerPortion(Number(e.target.value))}
              required
            />
          </label>
          <label>
            Белки / порция
            <input
              type="number"
              step="any"
              min={0}
              value={proteinPerPortion}
              onChange={(e) => setProteinPerPortion(Number(e.target.value))}
              required
            />
          </label>
          <label>
            Жиры / порция
            <input
              type="number"
              step="any"
              min={0}
              value={fatPerPortion}
              onChange={(e) => setFatPerPortion(Number(e.target.value))}
              required
            />
          </label>
          <label>
            Углеводы / порция
            <input
              type="number"
              step="any"
              min={0}
              value={carbsPerPortion}
              onChange={(e) => setCarbsPerPortion(Number(e.target.value))}
              required
            />
          </label>
        </div>

        <div className="flags" style={{ marginTop: '0.75rem' }}>
          <label>
            <input
              type="checkbox"
              checked={isVegan}
              disabled={!canVegan}
              onChange={(e) => setIsVegan(e.target.checked)}
            />
            Веган
          </label>
          <label>
            <input
              type="checkbox"
              checked={isGlutenFree}
              disabled={!canGluten}
              onChange={(e) => setIsGlutenFree(e.target.checked)}
            />
            Без глютена
          </label>
          <label>
            <input
              type="checkbox"
              checked={isSugarFree}
              disabled={!canSugar}
              onChange={(e) => setIsSugarFree(e.target.checked)}
            />
            Без сахара
          </label>
        </div>

        <div style={{ marginTop: '1rem' }}>
          <strong>Фотографии</strong> (до 5)
          <div className="thumbs" style={{ marginTop: '0.35rem' }}>
            {photoPaths.map((p, idx) => (
              <span key={p}>
                <img src={imgSrc(p)} alt="" />
                <button type="button" onClick={() => setPhotoPaths((x) => x.filter((_, i) => i !== idx))}>
                  ×
                </button>
              </span>
            ))}
          </div>
          {photoPaths.length < 5 && (
            <label style={{ display: 'block', marginTop: '0.5rem' }}>
              Добавить файлы
              <input type="file" accept="image/*" multiple onChange={onPickPhotos} />
            </label>
          )}
        </div>

        <div className="row-actions" style={{ marginTop: '1rem' }}>
          <button type="submit" className="primary">
            Сохранить
          </button>
          <Link to={isNew ? '/dishes' : `/dishes/${id}`}>
            <button type="button">Отмена</button>
          </Link>
        </div>
      </form>
    </div>
  )
}
