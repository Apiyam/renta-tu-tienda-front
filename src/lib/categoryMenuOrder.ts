import type { Category } from './types'
import { FEATURED_CATEGORY_ID } from './catalogFilters'
import { sortByCatalogPriority } from './catalogOrder'

export const MENU_KEY_FEATURED = 'featured'
export const MENU_KEY_ALL = 'all'

export type CategoryMenuEntry = {
  key: string
  categoryId: number | null
  label: string
  isFeatured: boolean
  category?: Category
}

export function categoryMenuKeyFromCategoryId(categoryId: number | null): string {
  if (categoryId === FEATURED_CATEGORY_ID) return MENU_KEY_FEATURED
  if (categoryId === null) return MENU_KEY_ALL
  return `cat-${categoryId}`
}

export function buildDefaultCategoryMenuOrder(
  categories: Category[],
  hasFeaturedProducts: boolean,
): string[] {
  const order: string[] = []
  if (hasFeaturedProducts) order.push(MENU_KEY_FEATURED)
  order.push(MENU_KEY_ALL)
  for (const category of sortByCatalogPriority(categories)) {
    order.push(`cat-${category.id}`)
  }
  return order
}

export function resolveCategoryMenuOrder(
  configured: string[] | null | undefined,
  categories: Category[],
  hasFeaturedProducts: boolean,
): string[] {
  const defaults = buildDefaultCategoryMenuOrder(categories, hasFeaturedProducts)
  if (!configured?.length) return defaults

  const categoryIds = new Set(categories.map((category) => category.id))
  const seen = new Set<string>()
  const result: string[] = []

  for (const key of configured) {
    if (key === MENU_KEY_FEATURED) {
      if (hasFeaturedProducts && !seen.has(key)) {
        result.push(key)
        seen.add(key)
      }
      continue
    }
    if (key === MENU_KEY_ALL) {
      if (!seen.has(key)) {
        result.push(key)
        seen.add(key)
      }
      continue
    }
    if (key.startsWith('cat-')) {
      const id = Number(key.slice(4))
      const normalized = `cat-${id}`
      if (categoryIds.has(id) && !seen.has(normalized)) {
        result.push(normalized)
        seen.add(normalized)
      }
    }
  }

  for (const key of defaults) {
    if (!seen.has(key)) result.push(key)
  }

  return result
}

export function buildCategoryMenuEntries(
  order: string[],
  categories: Category[],
): CategoryMenuEntry[] {
  const byId = new Map(categories.map((category) => [category.id, category]))
  const entries: CategoryMenuEntry[] = []

  for (const key of order) {
    if (key === MENU_KEY_FEATURED) {
      entries.push({
        key,
        categoryId: FEATURED_CATEGORY_ID,
        label: 'Destacados',
        isFeatured: true,
      })
      continue
    }
    if (key === MENU_KEY_ALL) {
      entries.push({
        key,
        categoryId: null,
        label: 'Todos',
        isFeatured: false,
      })
      continue
    }
    if (!key.startsWith('cat-')) continue
    const id = Number(key.slice(4))
    const category = byId.get(id)
    if (!category) continue
    entries.push({
      key,
      categoryId: id,
      label: category.name,
      isFeatured: false,
      category,
    })
  }

  return entries
}

export function resolveCategoryMenuEntries(
  configured: string[] | null | undefined,
  categories: Category[],
  hasFeaturedProducts: boolean,
): CategoryMenuEntry[] {
  const order = resolveCategoryMenuOrder(configured, categories, hasFeaturedProducts)
  return buildCategoryMenuEntries(order, categories)
}
