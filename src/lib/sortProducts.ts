import type { Category, Product } from './types'

export type ProductSort = 'default' | 'name_asc' | 'price_asc' | 'price_desc'

export const SORT_OPTIONS: { value: ProductSort; label: string }[] = [
  { value: 'default', label: 'Precio: mayor a menor' },
  { value: 'price_asc', label: 'Precio: menor a mayor' },
  { value: 'name_asc', label: 'Nombre (A-Z)' },
]

export function compareProductPriceDesc(a: Product, b: Product): number {
  if (a.hide_price && b.hide_price) return 0
  if (a.hide_price && !b.hide_price) return 1
  if (!a.hide_price && b.hide_price) return -1
  return b.price - a.price
}

export function compareProductPriceAsc(a: Product, b: Product): number {
  if (a.hide_price && b.hide_price) return 0
  if (a.hide_price && !b.hide_price) return 1
  if (!a.hide_price && b.hide_price) return -1
  return a.price - b.price
}

export function sortByPriceDesc(products: Product[]): Product[] {
  return [...products].sort(compareProductPriceDesc)
}

export function sortProducts(products: Product[], sort: ProductSort): Product[] {
  const list = [...products]

  if (sort === 'name_asc') {
    return list.sort((a, b) => a.name.localeCompare(b.name, 'es', { sensitivity: 'base' }))
  }

  if (sort === 'price_asc') {
    return list.sort(compareProductPriceAsc)
  }

  return sortByPriceDesc(list)
}

export interface ProductCategorySection {
  title: string
  products: Product[]
}

/** Agrupa productos por categoría (orden del panel) y ordena cada grupo por precio. */
export function groupProductsByCategory(
  products: Product[],
  categories: Category[],
  sort: ProductSort,
): ProductCategorySection[] {
  const sections: ProductCategorySection[] = []
  const categoryIds = new Set(categories.map((c) => c.id))

  for (const category of categories) {
    const inCategory = products.filter((p) => p.brand_id === category.id)
    if (inCategory.length === 0) continue
    sections.push({
      title: category.name,
      products: sortProducts(inCategory, sort),
    })
  }

  const uncategorized = products.filter((p) => !categoryIds.has(p.brand_id))
  if (uncategorized.length > 0) {
    sections.push({
      title: 'Otros',
      products: sortProducts(uncategorized, sort),
    })
  }

  return sections
}

export function countActiveFilters(
  categoryId: number | null,
  subcategoryId: number | null,
  sort: ProductSort,
  defaults?: { categoryId?: number | null; sort?: ProductSort },
): number {
  const defaultCategoryId = defaults?.categoryId ?? null
  const defaultSort = defaults?.sort ?? 'price_asc'
  let n = 0
  if (categoryId !== defaultCategoryId) n += 1
  if (subcategoryId != null) n += 1
  if (sort !== defaultSort) n += 1
  return n
}
