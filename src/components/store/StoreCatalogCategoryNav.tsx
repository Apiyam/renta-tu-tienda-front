import type { Category, Subcategory } from '../../lib/types'
import { StoreHorizontalCategoryMenu } from './StoreHorizontalCategoryMenu'

interface StoreCatalogCategoryNavProps {
  categories: Category[]
  allSubcategories: Subcategory[]
  hasFeaturedProducts?: boolean
  selectedCategoryId: number | null
  selectedSubcategoryId: number | null
  onCategorySelect: (id: number | null) => void
  onSubcategorySelect: (id: number | null) => void
  onNavigate?: (categoryId: number | null, subcategoryId?: number | null) => void
}

export function StoreCatalogCategoryNav(props: StoreCatalogCategoryNavProps) {
  return (
    <section className="hidden md:block shrink-0 z-40 overflow-visible">
      <StoreHorizontalCategoryMenu {...props} />
    </section>
  )
}
