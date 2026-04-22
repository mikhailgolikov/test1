import { expect, test } from '@playwright/test'

/**
 * Системные UI-тесты «Книга рецептов» (через браузер, полный стек).
 *
 * Тест-дизайн:
 * — Эквивалентное разбиение (EP): классы входных данных, дающих схожее поведение UI.
 * — Анализ граничных значений (BVA): значения на границе допустимой области и сразу за ней.
 */

async function openNewProduct(page: import('@playwright/test').Page) {
  await page.goto('/products')
  await page.getByTestId('products-new-btn').click()
  await expect(page.getByTestId('product-form')).toBeVisible()
}

/** Валидный «типичный» продукт: ТЗ — сумма БЖУ на 100 г ≤ 100, калорийность ≥ 0. */
async function fillProductMacros(
  page: import('@playwright/test').Page,
  name: string,
  opts: { kcal: string; p: string; f: string; c: string },
) {
  await page.getByTestId('product-name').fill(name)
  await page.getByTestId('product-calories-100').fill(opts.kcal)
  await page.getByTestId('product-protein-100').fill(opts.p)
  await page.getByTestId('product-fat-100').fill(opts.f)
  await page.getByTestId('product-carbs-100').fill(opts.c)
}

test.describe('Эквивалентное разбиение (EP)', () => {
  test('EP-навигация: разделы «Продукты» и «Блюда» открывают соответствующие экраны', async ({
    page,
  }) => {
    await page.goto('/products')
    await expect(page.getByTestId('products-page')).toBeVisible()

    await page.getByTestId('nav-dishes').click()
    await expect(page.getByTestId('dishes-page')).toBeVisible()

    await page.getByTestId('nav-products').click()
    await expect(page.getByTestId('products-page')).toBeVisible()
  })

  test('EP-успешное создание: валидные данные → карточка продукта с ожидаемым названием', async ({
    page,
  }) => {
    const name = `EP-ok-${Date.now()}`
    await openNewProduct(page)
    await fillProductMacros(page, name, { kcal: '120', p: '10', f: '10', c: '10' })
    await page.getByTestId('product-submit').click()

    await expect(page).toHaveURL(/\/products\/[0-9a-f-]+$/i)
    await expect(page.getByTestId('product-detail-title')).toHaveText(name)
  })

  test('EP-поиск: подстрока в названии отфильтровывает список (класс «совпадение по имени»)', async ({
    page,
  }) => {
    const token = `FindMe-${Date.now()}`
    await openNewProduct(page)
    await fillProductMacros(page, token, { kcal: '50', p: '5', f: '5', c: '5' })
    await page.getByTestId('product-submit').click()
    await expect(page.getByTestId('product-detail-title')).toHaveText(token)

    await page.goto('/products')
    await page.getByTestId('product-search').fill('___nomatch___')
    await expect(page.getByRole('link', { name: token })).toHaveCount(0)

    await page.getByTestId('product-search').fill(token.slice(0, 8))
    await expect(page.getByRole('link', { name: token })).toBeVisible()
  })
})

test.describe('Анализ граничных значений (BVA)', () => {
  test('BVA-название: нижняя граница ТЗ (2 символа) — создание проходит', async ({ page }) => {
    const name = 'АБ'
    await openNewProduct(page)
    await fillProductMacros(page, name, { kcal: '1', p: '1', f: '1', c: '1' })
    await page.getByTestId('product-submit').click()
    await expect(page.getByTestId('product-detail-title')).toHaveText(name)
  })

  test('BVA-название: 1 символ (вне области) — форма не отправляется, остаёмся на /products/new', async ({
    page,
  }) => {
    await openNewProduct(page)
    await fillProductMacros(page, 'А', { kcal: '10', p: '1', f: '1', c: '1' })
    await page.getByTestId('product-submit').click()
    await expect(page).toHaveURL(/\/products\/new$/)
    await expect(page.getByTestId('product-edit-page')).toBeVisible()
  })

  test('BVA-БЖУ: сумма на 100 г ровно 100 — допустимый максимум', async ({ page }) => {
    const name = `BVA-bju100-${Date.now()}`
    await openNewProduct(page)
    await fillProductMacros(page, name, { kcal: '100', p: '40', f: '30', c: '30' })
    await page.getByTestId('product-submit').click()
    await expect(page.getByTestId('product-detail-title')).toHaveText(name)
  })

  test('BVA-БЖУ: сумма 100.0001 — за границей (сервер отклоняет, ошибка в UI)', async ({ page }) => {
    await openNewProduct(page)
    await fillProductMacros(page, `BVA-bju-bad-${Date.now()}`, {
      kcal: '100',
      p: '40',
      f: '30',
      c: '30.0001',
    })
    await page.getByTestId('product-submit').click()
    await expect(page.getByTestId('product-form-error')).toContainText('100')
  })
})
