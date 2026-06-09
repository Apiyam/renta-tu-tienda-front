import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import type { Category, Subcategory } from '../../lib/types'
import { FEATURED_CATEGORY_ID } from '../../lib/catalogFilters'
import { sortByCatalogPriority } from '../../lib/catalogOrder'
import { resolveCategoryMenuEntries, type CategoryMenuEntry } from '../../lib/categoryMenuOrder'
import { useStoreShell } from '../../lib/storeShell'
import { FeaturedCategoryBadge } from './FeaturedCategoryBadge'

type MenuKey = string

interface StoreHorizontalCategoryMenuProps {
  categories: Category[]
  allSubcategories: Subcategory[]
  hasFeaturedProducts?: boolean
  selectedCategoryId: number | null
  selectedSubcategoryId: number | null
  onCategorySelect: (id: number | null) => void
  onSubcategorySelect: (id: number | null) => void
  onNavigate?: (categoryId: number | null, subcategoryId?: number | null) => void
}

interface MenuPosition {
  top: number
  left: number
  minWidth: number
}

function ChevronDownIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" className={className} aria-hidden>
      <path
        fill="currentColor"
        d="M5.23 7.21a.75.75 0 0 1 1.06.02L10 10.94l3.71-3.71a.75.75 0 1 1 1.06 1.06l-4.24 4.25a.75.75 0 0 1-1.06 0L5.21 8.29a.75.75 0 0 1 .02-1.08Z"
      />
    </svg>
  )
}

function TabPointer() {
  return (
    <span
      className="pointer-events-none absolute left-1/2 bottom-0 z-20 -translate-x-1/2 translate-y-full"
      aria-hidden
    >
      <span className="block h-0 w-0 border-x-[8px] border-x-transparent border-t-[8px] border-t-[var(--store-primary)]" />
    </span>
  )
}

export function StoreHorizontalCategoryMenu({
  categories,
  allSubcategories,
  hasFeaturedProducts = false,
  selectedCategoryId,
  selectedSubcategoryId,
  onCategorySelect,
  onSubcategorySelect,
  onNavigate,
}: StoreHorizontalCategoryMenuProps) {
  const { branding } = useStoreShell()
  const barRef = useRef<HTMLElement>(null)
  const dropdownRef = useRef<HTMLUListElement>(null)
  const tabRefs = useRef<Map<MenuKey, HTMLLIElement>>(new Map())
  const closeTimerRef = useRef<number | null>(null)

  const [openKey, setOpenKey] = useState<MenuKey | null>(null)
  const [openCategoryId, setOpenCategoryId] = useState<number | null>(null)
  const [openSubs, setOpenSubs] = useState<Subcategory[]>([])
  const [menuPos, setMenuPos] = useState<MenuPosition | null>(null)

  const menuEntries = useMemo(
    () =>
      resolveCategoryMenuEntries(
        branding?.catalogSettings?.categoryMenuOrder,
        categories,
        hasFeaturedProducts,
      ),
    [branding?.catalogSettings?.categoryMenuOrder, categories, hasFeaturedProducts],
  )

  const clearCloseTimer = useCallback(() => {
    if (closeTimerRef.current != null) {
      window.clearTimeout(closeTimerRef.current)
      closeTimerRef.current = null
    }
  }, [])

  const closeDropdown = useCallback(() => {
    clearCloseTimer()
    setOpenKey(null)
    setOpenCategoryId(null)
    setOpenSubs([])
    setMenuPos(null)
  }, [clearCloseTimer])

  const measureTab = useCallback((key: MenuKey): MenuPosition | null => {
    const el = tabRefs.current.get(key)
    if (!el) return null
    const rect = el.getBoundingClientRect()
    return {
      top: rect.bottom,
      left: rect.left,
      minWidth: Math.max(rect.width, 168),
    }
  }, [])

  const openDropdown = useCallback(
    (key: MenuKey, categoryId: number, subs: Subcategory[]) => {
      clearCloseTimer()
      const pos = measureTab(key)
      if (!pos) return
      setOpenKey(key)
      setOpenCategoryId(categoryId)
      setOpenSubs(subs)
      setMenuPos(pos)
    },
    [clearCloseTimer, measureTab],
  )

  const scheduleClose = useCallback(() => {
    clearCloseTimer()
    closeTimerRef.current = window.setTimeout(closeDropdown, 120)
  }, [clearCloseTimer, closeDropdown])

  useEffect(() => {
    if (!openKey) return

    const reposition = () => {
      const pos = measureTab(openKey)
      if (pos) setMenuPos(pos)
    }

    window.addEventListener('resize', reposition)
    window.addEventListener('scroll', reposition, true)
    return () => {
      window.removeEventListener('resize', reposition)
      window.removeEventListener('scroll', reposition, true)
    }
  }, [openKey, measureTab])

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const target = event.target as Node
      if (barRef.current?.contains(target) || dropdownRef.current?.contains(target)) return
      closeDropdown()
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeDropdown()
    }
    document.addEventListener('click', onClick)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('click', onClick)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [closeDropdown])

  useEffect(() => () => clearCloseTimer(), [clearCloseTimer])

  const isTabActive = (categoryId: number | null) => selectedCategoryId === categoryId

  const pickCategory = (id: number | null) => {
    if (onNavigate) onNavigate(id, null)
    else {
      onCategorySelect(id)
      onSubcategorySelect(null)
    }
    closeDropdown()
  }

  const pickSubcategory = (categoryId: number, subcategoryId: number | null) => {
    if (onNavigate) onNavigate(categoryId, subcategoryId)
    else {
      onCategorySelect(categoryId)
      onSubcategorySelect(subcategoryId)
    }
    closeDropdown()
  }

  const renderTab = (entry: CategoryMenuEntry) => {
    const { key, categoryId, label, isFeatured } = entry
    const subs =
      categoryId != null && categoryId !== FEATURED_CATEGORY_ID
        ? sortByCatalogPriority(allSubcategories.filter((sub) => sub.category_id === categoryId))
        : []
    const hasSubs = subs.length > 0
    const active = isTabActive(categoryId)
    const dropdownOpen = openKey === key

    return (
      <li
        key={key}
        ref={(el) => {
          if (el) tabRefs.current.set(key, el)
          else tabRefs.current.delete(key)
        }}
        className="relative shrink-0"
        onMouseEnter={() => {
          if (hasSubs && categoryId != null) openDropdown(key, categoryId, subs)
        }}
        onMouseLeave={() => {
          if (hasSubs) scheduleClose()
        }}
      >
        <button
          type="button"
          className={`relative flex h-12 items-center gap-1.5 whitespace-nowrap px-5 text-sm font-medium transition-colors ${
            isFeatured
              ? active || dropdownOpen
                ? 'text-white'
                : 'text-white/90 hover:text-white'
              : active || dropdownOpen
                ? 'bg-[var(--store-primary)] text-white'
                : 'text-white/90 hover:bg-white/10 hover:text-white'
          }`}
          aria-expanded={hasSubs ? dropdownOpen : undefined}
          aria-haspopup={hasSubs ? 'menu' : undefined}
          onClick={(event) => {
            event.stopPropagation()
            pickCategory(categoryId)
          }}
        >
          {isFeatured ? (
            <span className={active || dropdownOpen ? 'rounded-md ring-2 ring-white ring-offset-1 ring-offset-neutral-900' : ''}>
              <FeaturedCategoryBadge />
            </span>
          ) : (
            <span>{label}</span>
          )}
          {hasSubs ? (
            <ChevronDownIcon
              className={`h-4 w-4 opacity-80 transition-transform ${dropdownOpen ? 'rotate-180' : ''}`}
            />
          ) : null}
          {((active && hasSubs) || dropdownOpen) && hasSubs ? <TabPointer /> : null}
        </button>
      </li>
    )
  }

  const dropdownPortal =
    openKey != null && openCategoryId != null && menuPos && openSubs.length > 0
      ? createPortal(
          <ul
            ref={dropdownRef}
            role="menu"
            className="fixed z-[200] overflow-hidden rounded-b-md border border-neutral-200/90 bg-neutral-100 py-1 shadow-xl"
            style={{
              top: menuPos.top,
              left: menuPos.left,
              minWidth: menuPos.minWidth,
            }}
            onMouseEnter={clearCloseTimer}
            onMouseLeave={scheduleClose}
          >
            <li role="none">
              <button
                type="button"
                role="menuitem"
                className={`block w-full px-4 py-2.5 text-left text-sm transition-colors hover:bg-white ${
                  selectedCategoryId === openCategoryId && selectedSubcategoryId === null
                    ? 'bg-white font-semibold text-neutral-900'
                    : 'text-neutral-700'
                }`}
                onClick={() => pickSubcategory(openCategoryId, null)}
              >
                Ver todo
              </button>
            </li>
            {openSubs.map((sub) => (
              <li key={sub.id} role="none">
                <button
                  type="button"
                  role="menuitem"
                  className={`block w-full px-4 py-2.5 text-left text-sm transition-colors hover:bg-white ${
                    selectedSubcategoryId === sub.id
                      ? 'bg-white font-semibold text-neutral-900'
                      : 'text-neutral-700'
                  }`}
                  onClick={() => pickSubcategory(openCategoryId, sub.id)}
                >
                  {sub.name}
                </button>
              </li>
            ))}
          </ul>,
          document.body,
        )
      : null

  return (
    <>
      <nav
        ref={barRef}
        className="store-category-menubar relative z-40 overflow-visible bg-neutral-900 shadow-[inset_0_-1px_0_rgba(255,255,255,0.08)]"
        aria-label="Categorías"
      >
        <ul className="flex items-stretch overflow-x-auto overflow-y-visible scrollbar-hide px-1">
          {menuEntries.map((entry) => renderTab(entry))}
        </ul>
      </nav>
      {dropdownPortal}
    </>
  )
}
