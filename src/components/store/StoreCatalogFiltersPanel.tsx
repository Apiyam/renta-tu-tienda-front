import type { ReactNode } from 'react'
import { useMemo } from 'react'
import { SfButton, SfChip, SfIconDelete } from '@storefront-ui/react'
import type { Category, Subcategory } from '../../lib/types'
import { resolveCategoryMenuEntries } from '../../lib/categoryMenuOrder'
import { imageSrc } from '../../lib/format'
import { countActiveFilters, SORT_OPTIONS, type ProductSort } from '../../lib/sortProducts'
import { useStoreShell } from '../../lib/storeShell'
import { FeaturedCategoryBadge } from './FeaturedCategoryBadge'

export interface StoreCatalogFiltersPanelProps {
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
  variant?: 'drawer' | 'sidebar'
  onApply?: () => void
}

function FilterSection({
  title,
  children,
  variant,
}: {
  title: string
  children: ReactNode
  variant: 'drawer' | 'sidebar'
}) {
  if (variant === 'sidebar') {
    return (
      <section className="py-4 first:pt-0">
        <h3 className="text-[11px] font-semibold uppercase tracking-wider text-neutral-400 mb-3 px-1">
          {title}
        </h3>
        {children}
      </section>
    )
  }

  return (
    <section className="mb-5">
      <p className="typography-text-xs font-semibold text-neutral-500 uppercase tracking-wide mb-2">
        {title}
      </p>
      {children}
    </section>
  )
}

function SidebarCategoryButton({
  active,
  label,
  image,
  isFeatured = false,
  onClick,
}: {
  active: boolean
  label: string
  image?: string | null
  isFeatured?: boolean
  onClick: () => void
}) {
  if (isFeatured) {
    return (
      <button
        type="button"
        className={`flex w-full items-center rounded-xl px-3 py-2.5 text-left transition-colors ${
          active ? 'ring-2 ring-[var(--store-primary)] ring-offset-1' : 'hover:bg-white/70'
        }`}
        onClick={onClick}
      >
        <FeaturedCategoryBadge active={false} className="px-3 py-1.5 text-xs" />
      </button>
    )
  }

  return (
    <button
      type="button"
      className={`group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm transition-colors ${
        active
          ? 'bg-white shadow-sm ring-1 ring-[var(--store-primary)]/25 font-semibold text-neutral-900'
          : 'text-neutral-600 hover:bg-white/70 hover:text-neutral-900'
      }`}
      onClick={onClick}
    >
      {image ? (
        <span className="flex h-9 w-9 shrink-0 overflow-hidden rounded-lg bg-neutral-100 ring-1 ring-neutral-200/80">
          <img src={image} alt="" className="h-full w-full object-cover" />
        </span>
      ) : (
        <span
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-xs font-bold uppercase ${
            active
              ? 'bg-[var(--store-primary)] text-white'
              : 'bg-neutral-200/80 text-neutral-500 group-hover:bg-neutral-200'
          }`}
        >
          {label.slice(0, 2)}
        </span>
      )}
      <span className="min-w-0 flex-1 truncate">{label}</span>
      {active ? (
        <span className="h-2 w-2 shrink-0 rounded-full bg-[var(--store-primary)]" aria-hidden />
      ) : null}
    </button>
  )
}

function DrawerChip({
  active,
  label,
  image,
  name,
  isFeatured = false,
  onChange,
}: {
  active: boolean
  label: string
  image?: string | null
  name: string
  isFeatured?: boolean
  onChange: () => void
}) {
  if (isFeatured) {
    return (
      <button
        type="button"
        className={`shrink-0 rounded-full transition-transform active:scale-95 ${
          active ? 'ring-2 ring-[var(--store-primary)] ring-offset-1' : ''
        }`}
        onClick={onChange}
      >
        <FeaturedCategoryBadge active={false} className="px-3 py-1.5 text-xs" />
      </button>
    )
  }

  return (
    <SfChip
      size="sm"
      className={`store-filter-chip ${active ? 'ring-2 ring-[var(--store-primary)]' : ''}`}
      slotPrefix={
        image ? <img src={image} alt="" className="w-5 h-5 rounded-full object-cover" /> : undefined
      }
      inputProps={{
        checked: active,
        name,
        onChange,
      }}
    >
      {label}
    </SfChip>
  )
}

export function StoreCatalogFiltersPanel({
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
  variant = 'drawer',
  onApply,
}: StoreCatalogFiltersPanelProps) {
  const { branding } = useStoreShell()
  const hasActiveFilters =
    countActiveFilters(selectedCategoryId, selectedSubcategoryId, sortBy, filterDefaults) > 0

  const categoryItems = useMemo(() => {
    return resolveCategoryMenuEntries(
      branding?.catalogSettings?.categoryMenuOrder,
      categories,
      hasFeaturedProducts ?? false,
    ).map((entry) => ({
      id: entry.categoryId,
      label: entry.label === 'Todos' ? 'Todos los productos' : entry.label,
      image: entry.category ? imageSrc(entry.category.image_base64) : null,
      isFeatured: entry.isFeatured,
      key: entry.key,
    }))
  }, [
    branding?.catalogSettings?.categoryMenuOrder,
    categories,
    hasFeaturedProducts,
  ])

  const sortControl =
    variant === 'sidebar' ? (
      <div className="space-y-1">
        {SORT_OPTIONS.map((opt) => {
          const active = sortBy === opt.value
          return (
            <button
              key={opt.value}
              type="button"
              className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-sm transition-colors ${
                active
                  ? 'bg-[var(--store-primary)]/10 font-medium text-neutral-900 ring-1 ring-[var(--store-primary)]/20'
                  : 'text-neutral-600 hover:bg-white/70'
              }`}
              onClick={() => onSortChange(opt.value)}
            >
              <span>{opt.label}</span>
              {active ? (
                <span className="h-1.5 w-1.5 rounded-full bg-[var(--store-primary)]" aria-hidden />
              ) : null}
            </button>
          )
        })}
      </div>
    ) : (
      <div className="flex flex-wrap gap-2">
        {SORT_OPTIONS.map((opt) => (
          <DrawerChip
            key={opt.value}
            active={sortBy === opt.value}
            label={opt.label}
            name="sort-filter"
            onChange={() => onSortChange(opt.value)}
          />
        ))}
      </div>
    )

  const categoryControl =
    variant === 'sidebar' ? (
      <nav className="space-y-1" aria-label="Categorías">
        {categoryItems.map((item) => (
          <SidebarCategoryButton
            key={item.key}
            active={selectedCategoryId === item.id}
            label={item.label}
            image={item.image}
            isFeatured={item.isFeatured}
            onClick={() => onCategorySelect(item.id)}
          />
        ))}
      </nav>
    ) : (
      <div className="flex flex-wrap gap-2">
        {categoryItems.map((item) => (
          <DrawerChip
            key={item.key}
            active={selectedCategoryId === item.id}
            label={item.label === 'Todos los productos' ? 'Todos' : item.label}
            image={item.image}
            isFeatured={item.isFeatured}
            name="drawer-category"
            onChange={() => onCategorySelect(item.id)}
          />
        ))}
      </div>
    )

  const subcategoryControl =
    subcategories.length > 0 ? (
      variant === 'sidebar' ? (
        <nav
          className="space-y-1 pl-2 border-l-2 border-[var(--store-primary)]/15 ml-1"
          aria-label="Subcategorías"
        >
          <SidebarCategoryButton
            active={selectedSubcategoryId === null}
            label="Ver todo"
            onClick={() => onSubcategorySelect(null)}
          />
          {subcategories.map((sub) => (
            <SidebarCategoryButton
              key={sub.id}
              active={selectedSubcategoryId === sub.id}
              label={sub.name}
              image={imageSrc(sub.image_base64)}
              onClick={() => onSubcategorySelect(sub.id)}
            />
          ))}
        </nav>
      ) : (
        <div className="flex flex-wrap gap-2">
          <DrawerChip
            active={selectedSubcategoryId === null}
            label="Ver todo"
            name="drawer-subcategory"
            onChange={() => onSubcategorySelect(null)}
          />
          {subcategories.map((sub) => (
            <DrawerChip
              key={sub.id}
              active={selectedSubcategoryId === sub.id}
              label={sub.name}
              image={imageSrc(sub.image_base64)}
              name="drawer-subcategory"
              onChange={() => onSubcategorySelect(sub.id)}
            />
          ))}
        </div>
      )
    ) : null

  if (variant === 'sidebar') {
    return null
  }

  return (
    <>
      <FilterSection title="Ordenar por" variant="drawer">
        {sortControl}
      </FilterSection>

      <FilterSection title="Categorías" variant="drawer">
        {categoryControl}
      </FilterSection>

      {subcategoryControl ? (
        <FilterSection title="Subcategorías" variant="drawer">
          {subcategoryControl}
        </FilterSection>
      ) : null}

      <div className="flex gap-2 mt-2">
        <SfButton
          variant="secondary"
          className="flex-1"
          disabled={!hasActiveFilters}
          slotPrefix={<SfIconDelete />}
          onClick={() => {
            onClearFilters()
            onApply?.()
          }}
        >
          Limpiar
        </SfButton>
        <SfButton className="flex-1 store-btn-primary" onClick={onApply}>
          Aplicar
        </SfButton>
      </div>
    </>
  )
}
