import type { Category, Subcategory } from './types'
import { FEATURED_CATEGORY_ID, isRealCategoryId } from './catalogFilters'

export const FEATURED_CATEGORY_SLUG = 'destacados'

export function slugifyCatalogName(name: string): string {
  return (
    name
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'categoria'
  )
}

export function getCategorySlug(category: Category, categories: Category[]): string {
  const base = slugifyCatalogName(category.name)
  const collision = categories.some(
    (other) => other.id !== category.id && slugifyCatalogName(other.name) === base,
  )
  return collision ? `${base}-${category.id}` : base
}

export function getSubcategorySlug(subcategory: Subcategory, siblings: Subcategory[]): string {
  const base = slugifyCatalogName(subcategory.name)
  const collision = siblings.some(
    (other) => other.id !== subcategory.id && slugifyCatalogName(other.name) === base,
  )
  return collision ? `${base}-${subcategory.id}` : base
}

export function resolveCategoryIdFromSlug(
  slug: string,
  categories: Category[],
): number | null | undefined {
  if (slug === FEATURED_CATEGORY_SLUG) return FEATURED_CATEGORY_ID
  for (const category of categories) {
    if (getCategorySlug(category, categories) === slug) return category.id
  }
  return undefined
}

export function resolveSubcategoryIdFromSlug(
  slug: string,
  subcategories: Subcategory[],
): number | null | undefined {
  for (const subcategory of subcategories) {
    if (getSubcategorySlug(subcategory, subcategories) === slug) return subcategory.id
  }
  return undefined
}

export function catalogCategoryPath(
  company: string,
  categoryId: number | null,
  categories: Category[],
  subcategoryId: number | null = null,
  allSubcategories: Subcategory[] = [],
): string {
  const base = `/${company}`
  if (categoryId === null) return base
  if (categoryId === FEATURED_CATEGORY_ID) {
    return `${base}/categoria/${FEATURED_CATEGORY_SLUG}`
  }
  if (!isRealCategoryId(categoryId)) return base

  const category = categories.find((c) => c.id === categoryId)
  if (!category) return base

  const categorySlug = getCategorySlug(category, categories)
  if (subcategoryId) {
    const siblings = allSubcategories.filter((s) => s.category_id === categoryId)
    const subcategory = siblings.find((s) => s.id === subcategoryId)
    if (subcategory) {
      const subSlug = getSubcategorySlug(subcategory, siblings)
      return `${base}/categoria/${categorySlug}/${subSlug}`
    }
  }

  return `${base}/categoria/${categorySlug}`
}

export function resolveCategorySeoLabel(
  categoryId: number | null,
  subcategoryId: number | null,
  categories: Category[],
  allSubcategories: Subcategory[],
): string | null {
  if (categoryId === FEATURED_CATEGORY_ID) return 'Destacados'
  if (!isRealCategoryId(categoryId)) return null

  const category = categories.find((c) => c.id === categoryId)
  if (!category) return null

  if (subcategoryId) {
    const sub = allSubcategories.find(
      (s) => s.id === subcategoryId && s.category_id === categoryId,
    )
    if (sub) return `${category.name} - ${sub.name}`
  }

  return category.name
}
