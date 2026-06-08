import { createPortal } from 'react-dom'
import { SfButton, SfDrawer, SfIconClose } from '@storefront-ui/react'
import type { Category, Subcategory } from '../../lib/types'
import type { ProductSort } from '../../lib/sortProducts'
import { StoreCatalogFiltersPanel } from './StoreCatalogFiltersPanel'

interface StoreFiltersDrawerProps {
  open: boolean
  onClose: () => void
  categories: Category[]
  subcategories: Subcategory[]
  hasFeaturedProducts?: boolean
  selectedCategoryId: number | null
  selectedSubcategoryId: number | null
  sortBy: ProductSort
  onCategorySelect: (id: number | null) => void
  onSubcategorySelect: (id: number | null) => void
  onSortChange: (sort: ProductSort) => void
  onClearFilters: () => void
  filterDefaults?: { categoryId?: number | null; sort?: ProductSort }
}

export function StoreFiltersDrawer({
  open,
  onClose,
  categories,
  subcategories,
  hasFeaturedProducts = false,
  selectedCategoryId,
  selectedSubcategoryId,
  sortBy,
  onCategorySelect,
  onSubcategorySelect,
  onSortChange,
  onClearFilters,
  filterDefaults,
}: StoreFiltersDrawerProps) {
  if (!open) return null

  return createPortal(
    <>
      <button
        type="button"
        className="fixed inset-0 z-[65] bg-neutral-950/55 backdrop-blur-[2px] md:hidden"
        aria-label="Cerrar filtros"
        onClick={onClose}
      />
      <SfDrawer
        open={open}
        onClose={onClose}
        placement="bottom"
        className="z-[75] store-drawer-panel max-h-[85dvh] bg-white rounded-t-2xl shadow-2xl border-t border-neutral-200 overflow-y-auto pb-[env(safe-area-inset-bottom)] md:hidden"
      >
        <div className="p-4">
          <div className="w-10 h-1 rounded-full bg-neutral-200 mx-auto mb-4" aria-hidden />
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-lg font-semibold text-neutral-900">Filtros y orden</h2>
            <SfButton variant="tertiary" square aria-label="Cerrar" onClick={onClose}>
              <SfIconClose />
            </SfButton>
          </div>

          <StoreCatalogFiltersPanel
            categories={categories}
            subcategories={subcategories}
            hasFeaturedProducts={hasFeaturedProducts}
            selectedCategoryId={selectedCategoryId}
            selectedSubcategoryId={selectedSubcategoryId}
            sortBy={sortBy}
            onCategorySelect={onCategorySelect}
            onSubcategorySelect={onSubcategorySelect}
            onSortChange={onSortChange}
            onClearFilters={onClearFilters}
            filterDefaults={filterDefaults}
            variant="drawer"
            onApply={onClose}
          />
        </div>
      </SfDrawer>
    </>,
    document.body,
  )
}
