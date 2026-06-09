import { resolveCatalogDefaults, type StoreCatalogSettings } from './catalogSettings'
import { catalogCategoryPath } from './catalogSlugs'
import type { Category, Subcategory } from './types'

/** Ruta del catálogo al pulsar "Catálogo" (categoría principal o todos los productos). */
export function resolveCatalogEntryPath(
  company: string,
  catalogSettings: StoreCatalogSettings | null | undefined,
  hasFeaturedProducts: boolean,
  categories: Category[],
  allSubcategories: Subcategory[] = [],
): string {
  const { defaultCategoryId } = resolveCatalogDefaults(
    catalogSettings ?? null,
    hasFeaturedProducts,
    categories,
  )
  return catalogCategoryPath(
    company,
    defaultCategoryId,
    categories,
    null,
    allSubcategories,
  )
}
