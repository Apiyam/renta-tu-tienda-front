import type { ProductSort } from './sortProducts'

export interface CatalogListState {
  scrollY: number
  categoryId: number | null
  subcategoryId: number | null
  search: string
  sortBy: ProductSort
}

function storageKey(company: string) {
  return `store_catalog_state_${company}`
}

export function saveCatalogListState(company: string, state: CatalogListState) {
  try {
    sessionStorage.setItem(storageKey(company), JSON.stringify(state))
  } catch {
    /* ignore quota errors */
  }
}

export function loadCatalogListState(company: string): CatalogListState | null {
  try {
    const raw = sessionStorage.getItem(storageKey(company))
    if (!raw) return null
    return JSON.parse(raw) as CatalogListState
  } catch {
    return null
  }
}

export function productDetailPath(company: string, productId: number) {
  return `/${company}/tiendita/catalogo/producto/${productId}`
}
