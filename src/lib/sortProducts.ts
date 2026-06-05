import type { Product } from './types'

export type ProductSort = 'default' | 'name_asc' | 'price_asc'

export const SORT_OPTIONS: { value: ProductSort; label: string }[] = [
  { value: 'default', label: 'Predeterminado' },
  { value: 'name_asc', label: 'Nombre (A-Z)' },
  { value: 'price_asc', label: 'Precio: menor a mayor' },
]

export function sortProducts(products: Product[], sort: ProductSort): Product[] {
  if (sort === 'default') return products

  const list = [...products]

  if (sort === 'name_asc') {
    return list.sort((a, b) => a.name.localeCompare(b.name, 'es', { sensitivity: 'base' }))
  }

  return list.sort((a, b) => {
    if (a.hide_price && !b.hide_price) return 1
    if (!a.hide_price && b.hide_price) return -1
    return a.price - b.price
  })
}

export function countActiveFilters(
  categoryId: number | null,
  subcategoryId: number | null,
  sort: ProductSort,
): number {
  let n = 0
  if (categoryId != null) n += 1
  if (subcategoryId != null) n += 1
  if (sort !== 'default') n += 1
  return n
}
