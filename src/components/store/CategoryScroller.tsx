import { SfChip } from '@storefront-ui/react'
import type { Category } from '../../lib/types'
import { imageSrc } from '../../lib/format'
import { FEATURED_CATEGORY_ID } from '../../lib/catalogFilters'

interface CategoryScrollerProps {
  categories: Category[]
  selectedId: number | null
  hasFeaturedProducts: boolean
  onSelect: (id: number | null) => void
}

export function CategoryScroller({
  categories,
  selectedId,
  hasFeaturedProducts,
  onSelect,
}: CategoryScrollerProps) {
  return (
    <section className="bg-white border-b border-neutral-100 md:hidden">
      <p className="px-4 md:px-6 pt-2 typography-text-xs font-semibold text-neutral-500 uppercase tracking-wide">
        Categorías
      </p>
      <section className="flex items-center gap-2 overflow-x-auto scrollbar-hide px-4 md:px-6 py-3">
        {hasFeaturedProducts ? (
          <SfChip
            size="sm"
            className={`store-filter-chip ${selectedId === FEATURED_CATEGORY_ID ? 'ring-2 ring-[var(--store-primary)]' : ''}`}
            inputProps={{
              checked: selectedId === FEATURED_CATEGORY_ID,
              name: 'category-filter',
              onChange: () => onSelect(FEATURED_CATEGORY_ID),
            }}
          >
            Destacados
          </SfChip>
        ) : null}
        <SfChip
          size="sm"
          className={`store-filter-chip ${selectedId === null ? 'ring-2 ring-[var(--store-primary)]' : ''}`}
          inputProps={{
            checked: selectedId === null,
            name: 'category-filter',
            onChange: () => onSelect(null),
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
              className={`store-filter-chip ${selectedId === category.id ? 'ring-2 ring-[var(--store-primary)]' : ''}`}
              slotPrefix={
                img ? (
                  <img src={img} alt="" className="w-5 h-5 rounded-full object-cover" />
                ) : undefined
              }
              inputProps={{
                checked: selectedId === category.id,
                name: 'category-filter',
                onChange: () => onSelect(category.id),
              }}
            >
              {category.name}
            </SfChip>
          )
        })}
      </section>
    </section>
  )
}
