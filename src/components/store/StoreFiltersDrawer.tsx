import { createPortal } from 'react-dom'
import {
  SfButton,
  SfChip,
  SfDrawer,
  SfIconCheckCircle,
  SfIconClose,
  SfIconDelete,
} from '@storefront-ui/react'
import type { Category, Subcategory } from '../../lib/types'
import { imageSrc } from '../../lib/format'
import { FEATURED_CATEGORY_ID } from '../../lib/catalogFilters'
import { countActiveFilters, SORT_OPTIONS, type ProductSort } from '../../lib/sortProducts'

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
}: StoreFiltersDrawerProps) {
  if (!open) return null

  const hasActiveFilters =
    countActiveFilters(selectedCategoryId, selectedSubcategoryId, sortBy) > 0

  return createPortal(
    <>
      <button
        type="button"
        className="fixed inset-0 z-[65] bg-neutral-950/55 backdrop-blur-[2px]"
        aria-label="Cerrar filtros"
        onClick={onClose}
      />
      <SfDrawer
        open={open}
        onClose={onClose}
        placement="bottom"
        className="z-[75] w-full max-w-lg mx-auto left-0 right-0 max-h-[85dvh] bg-white rounded-t-2xl shadow-2xl border-t border-neutral-200 overflow-y-auto pb-[env(safe-area-inset-bottom)]"
      >
        <div className="p-4">
          <div className="w-10 h-1 rounded-full bg-neutral-200 mx-auto mb-4" aria-hidden />
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-lg font-semibold text-neutral-900">Filtros y orden</h2>
            <SfButton variant="tertiary" square aria-label="Cerrar" onClick={onClose}>
              <SfIconClose />
            </SfButton>
          </div>

          <section className="mb-5">
            <p className="typography-text-xs font-semibold text-neutral-500 uppercase tracking-wide mb-2">
              Ordenar por
            </p>
            <div className="flex flex-wrap gap-2">
              {SORT_OPTIONS.map((opt) => (
                <SfChip
                  key={opt.value}
                  size="sm"
                  className={`store-filter-chip ${sortBy === opt.value ? 'ring-2 ring-[var(--store-primary)]' : ''}`}
                  inputProps={{
                    checked: sortBy === opt.value,
                    name: 'sort-filter',
                    onChange: () => onSortChange(opt.value),
                  }}
                >
                  {opt.label}
                </SfChip>
              ))}
            </div>
          </section>

          <section className="mb-5">
            <p className="typography-text-xs font-semibold text-neutral-500 uppercase tracking-wide mb-2">
              Categorías
            </p>
            <div className="flex flex-wrap gap-2">
              {hasFeaturedProducts ? (
                <SfChip
                  size="sm"
                  className={`store-filter-chip ${selectedCategoryId === FEATURED_CATEGORY_ID ? 'ring-2 ring-[var(--store-primary)]' : ''}`}
                  inputProps={{
                    checked: selectedCategoryId === FEATURED_CATEGORY_ID,
                    name: 'drawer-category',
                    onChange: () => onCategorySelect(FEATURED_CATEGORY_ID),
                  }}
                >
                  Destacados
                </SfChip>
              ) : null}
              <SfChip
                size="sm"
                className={`store-filter-chip ${selectedCategoryId === null ? 'ring-2 ring-[var(--store-primary)]' : ''}`}
                inputProps={{
                  checked: selectedCategoryId === null,
                  name: 'drawer-category',
                  onChange: () => onCategorySelect(null),
                }}
              >
                Todos
              </SfChip>
              {categories.map((category) => {
                const img = imageSrc(category.image_base64)
                return (
                  <SfChip
                    key={category.id}
                    size="sm"
                    className={`store-filter-chip ${selectedCategoryId === category.id ? 'ring-2 ring-[var(--store-primary)]' : ''}`}
                    slotPrefix={
                      img ? (
                        <img src={img} alt="" className="w-5 h-5 rounded-full object-cover" />
                      ) : undefined
                    }
                    inputProps={{
                      checked: selectedCategoryId === category.id,
                      name: 'drawer-category',
                      onChange: () => onCategorySelect(category.id),
                    }}
                  >
                    {category.name}
                  </SfChip>
                )
              })}
            </div>
          </section>

          {subcategories.length > 0 ? (
            <section className="mb-4">
              <p className="typography-text-xs font-semibold text-neutral-500 uppercase tracking-wide mb-2">
                Subcategorías
              </p>
              <div className="flex flex-wrap gap-2">
                <SfChip
                  size="sm"
                  className={`store-filter-chip ${selectedSubcategoryId === null ? 'ring-2 ring-[var(--store-primary)]' : ''}`}
                  inputProps={{
                    checked: selectedSubcategoryId === null,
                    name: 'drawer-subcategory',
                    onChange: () => onSubcategorySelect(null),
                  }}
                >
                  Ver todo
                </SfChip>
                {subcategories.map((sub) => {
                  const img = imageSrc(sub.image_base64)
                  return (
                    <SfChip
                      key={sub.id}
                      size="sm"
                      className={`store-filter-chip ${selectedSubcategoryId === sub.id ? 'ring-2 ring-[var(--store-primary)]' : ''}`}
                      slotPrefix={
                        img ? <img src={img} alt="" className="w-5 h-5 rounded-full object-cover" /> : undefined
                      }
                      inputProps={{
                        checked: selectedSubcategoryId === sub.id,
                        name: 'drawer-subcategory',
                        onChange: () => onSubcategorySelect(sub.id),
                      }}
                    >
                      {sub.name}
                    </SfChip>
                  )
                })}
              </div>
            </section>
          ) : null}

          <div className="flex gap-2 mt-2">
            <SfButton
              variant="secondary"
              className="flex-1"
              disabled={!hasActiveFilters}
              slotPrefix={<SfIconDelete />}
              onClick={() => {
                onClearFilters()
                onClose()
              }}
            >
              Limpiar
            </SfButton>
            <SfButton
              className="flex-1 store-btn-primary"
              slotPrefix={<SfIconCheckCircle />}
              onClick={onClose}
            >
              Aplicar
            </SfButton>
          </div>
        </div>
      </SfDrawer>
    </>,
    document.body,
  )
}
