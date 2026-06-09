import { FEATURED_CATEGORY_ID } from './catalogFilters'
import type { ProductSort } from './sortProducts'

export type StoreCatalogSettings = {
  defaultCategoryId: number | null
  defaultSort: ProductSort
  categoryMenuOrder?: string[] | null
}

export const DEFAULT_STORE_CATALOG_SETTINGS: StoreCatalogSettings = {
  defaultCategoryId: FEATURED_CATEGORY_ID,
  defaultSort: 'price_asc',
}

const VALID_SORTS = new Set<ProductSort>(['default', 'name_asc', 'price_asc', 'price_desc'])

export function parseCatalogSettingsFromConfig(raw: unknown): StoreCatalogSettings | null {
  if (!raw || typeof raw !== 'object') return null
  const config = raw as Record<string, unknown>
  if (!config.catalog || typeof config.catalog !== 'object') return null

  const catalog = config.catalog as Record<string, unknown>
  let defaultCategoryId: number | null = null

  if (catalog.defaultCategoryId === 'featured' || catalog.defaultCategoryId === FEATURED_CATEGORY_ID) {
    defaultCategoryId = FEATURED_CATEGORY_ID
  } else if (
    catalog.defaultCategoryId === 'all' ||
    catalog.defaultCategoryId === null ||
    catalog.defaultCategoryId === undefined
  ) {
    defaultCategoryId = null
  } else {
    const id = Number(catalog.defaultCategoryId)
    defaultCategoryId = Number.isFinite(id) && id > 0 ? id : null
  }

  const sortRaw = String(catalog.defaultSort || 'price_asc') as ProductSort
  const defaultSort = VALID_SORTS.has(sortRaw) ? sortRaw : 'price_asc'

  let categoryMenuOrder: string[] | null = null
  if (Array.isArray(catalog.categoryMenuOrder)) {
    categoryMenuOrder = catalog.categoryMenuOrder.filter(
      (item): item is string => typeof item === 'string' && item.trim().length > 0,
    )
  }

  return { defaultCategoryId, defaultSort, categoryMenuOrder }
}

export function resolveCatalogDefaults(
  configured: StoreCatalogSettings | null | undefined,
  hasFeaturedProducts: boolean,
  categories: { id: number }[] = [],
): StoreCatalogSettings {
  if (configured) {
    let { defaultCategoryId, defaultSort } = configured

    if (defaultCategoryId === FEATURED_CATEGORY_ID && !hasFeaturedProducts) {
      defaultCategoryId = null
    }

    if (
      defaultCategoryId != null &&
      defaultCategoryId !== FEATURED_CATEGORY_ID &&
      !categories.some((c) => c.id === defaultCategoryId)
    ) {
      defaultCategoryId = null
    }

    return { defaultCategoryId, defaultSort }
  }

  return {
    defaultCategoryId: hasFeaturedProducts ? FEATURED_CATEGORY_ID : null,
    defaultSort: 'price_asc',
  }
}
