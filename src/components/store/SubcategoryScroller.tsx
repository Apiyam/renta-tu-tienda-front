import { SfChip } from '@storefront-ui/react'
import type { Subcategory } from '../../lib/types'
import { imageSrc } from '../../lib/format'

interface SubcategoryScrollerProps {
  subcategories: Subcategory[]
  selectedId: number | null
  onSelect: (id: number | null) => void
}

export function SubcategoryScroller({ subcategories, selectedId, onSelect }: SubcategoryScrollerProps) {
  if (subcategories.length === 0) return null

  return (
    <section className="bg-neutral-50 border-b border-neutral-100 md:hidden">
      <p className="px-4 md:px-6 pt-2 typography-text-xs font-semibold text-neutral-500 uppercase tracking-wide">Subcategorías</p>
      <section className="flex items-center gap-2 overflow-x-auto scrollbar-hide px-4 md:px-6 py-3">
        <SfChip
          size="sm"
          className={`store-filter-chip ${selectedId === null ? 'ring-2 ring-[var(--store-primary)]' : ''}`}
          inputProps={{
            checked: selectedId === null,
            name: 'subcategory-filter',
            onChange: () => onSelect(null),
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
              className={`store-filter-chip ${selectedId === sub.id ? 'ring-2 ring-[var(--store-primary)]' : ''}`}
              slotPrefix={
                img ? <img src={img} alt="" className="w-5 h-5 rounded-full object-cover" /> : undefined
              }
              inputProps={{
                checked: selectedId === sub.id,
                name: 'subcategory-filter',
                onChange: () => onSelect(sub.id),
              }}
            >
              {sub.name}
            </SfChip>
          )
        })}
      </section>
    </section>
  )
}
