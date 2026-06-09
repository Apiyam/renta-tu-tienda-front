import { useMemo } from 'react'
import { SfChip } from '@storefront-ui/react'
import type { Category } from '../../lib/types'
import { imageSrc } from '../../lib/format'
import { FEATURED_CATEGORY_ID } from '../../lib/catalogFilters'
import { resolveCategoryMenuEntries } from '../../lib/categoryMenuOrder'
import { useStoreShell } from '../../lib/storeShell'
import { FeaturedCategoryBadge } from './FeaturedCategoryBadge'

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
  const { branding } = useStoreShell()

  const menuEntries = useMemo(
    () =>
      resolveCategoryMenuEntries(
        branding?.catalogSettings?.categoryMenuOrder,
        categories,
        hasFeaturedProducts,
      ),
    [branding?.catalogSettings?.categoryMenuOrder, categories, hasFeaturedProducts],
  )

  return (
    <section className="bg-white border-b border-neutral-100 md:hidden">
      <p className="px-4 md:px-6 pt-2 typography-text-xs font-semibold text-neutral-500 uppercase tracking-wide">
        Categorías
      </p>
      <section className="flex items-center gap-2 overflow-x-auto scrollbar-hide px-4 md:px-6 py-3">
        {menuEntries.map((entry) => {
          const active = selectedId === entry.categoryId
          const label = entry.label === 'Todos' ? 'Todos' : entry.label

          if (entry.isFeatured) {
            return (
              <button
                key={entry.key}
                type="button"
                className={`shrink-0 rounded-full transition-transform active:scale-95 ${
                  active ? 'ring-2 ring-[var(--store-primary)] ring-offset-1' : ''
                }`}
                onClick={() => onSelect(FEATURED_CATEGORY_ID)}
              >
                <FeaturedCategoryBadge active={false} className="px-3 py-1.5 text-xs" />
              </button>
            )
          }

          const img = entry.category ? imageSrc(entry.category.image_base64) : null

          return (
            <SfChip
              key={entry.key}
              size="sm"
              className={`store-filter-chip ${active ? 'ring-2 ring-[var(--store-primary)]' : ''}`}
              slotPrefix={
                img ? (
                  <img src={img} alt="" className="w-5 h-5 rounded-full object-cover" />
                ) : undefined
              }
              inputProps={{
                checked: active,
                name: 'category-filter',
                onChange: () => onSelect(entry.categoryId),
              }}
            >
              {label}
            </SfChip>
          )
        })}
      </section>
    </section>
  )
}
