'use client'

import { useMemo, type ReactNode } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import {
  SfIconContactSupport,
  SfIconDelete,
  SfIconHome,
  SfIconShoppingCart,
} from '@storefront-ui/react'
import { useCart } from '../../lib/cart'
import { formatCartBadge } from '../../lib/cartBadge'
import { countActiveFilters, SORT_OPTIONS } from '../../lib/sortProducts'
import { resolveCatalogDefaults } from '../../lib/catalogSettings'
import { resolveCatalogEntryPath } from '../../lib/catalogEntry'
import { catalogCategoryPath } from '../../lib/catalogSlugs'
import { useStoreShell } from '../../lib/storeShell'

function SidebarNavLink({
  to,
  active,
  icon,
  label,
  badge,
  onClick,
}: {
  to?: string
  active?: boolean
  icon: ReactNode
  label: string
  badge?: string | null
  onClick?: () => void
}) {
  const className = `relative flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors no-underline ${
    active
      ? 'bg-[var(--store-primary)] text-white shadow-sm'
      : 'text-neutral-700 hover:bg-white/80 hover:text-neutral-900'
  }`

  const content = (
    <>
      <span
        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
          active ? 'bg-white/15' : 'bg-white/60 ring-1 ring-neutral-200/60'
        }`}
      >
        {icon}
      </span>
      <span className="flex-1 text-left">{label}</span>
      {badge ? (
        <span
          className={`min-w-[22px] rounded-full px-1.5 py-0.5 text-center text-[11px] font-bold leading-none ${
            active ? 'bg-white text-[var(--store-primary)]' : 'store-cart-badge'
          }`}
        >
          {badge}
        </span>
      ) : null}
    </>
  )

  if (onClick) {
    return (
      <button type="button" className={`${className} border-0 cursor-pointer`} onClick={onClick}>
        {content}
      </button>
    )
  }

  return (
    <Link href={to!} className={className}>
      {content}
    </Link>
  )
}

export function StoreSidebar() {
  const pathname = usePathname()
  const router = useRouter()
  const { totalItems } = useCart()
  const {
    company,
    branding,
    catalogSelection,
    catalogData,
    setCatalogSort,
    clearCatalogFilters,
  } = useStoreShell()

  const base = company ? `/${company}` : ''
  const categories = catalogData?.categories ?? []
  const allSubcategories = catalogData?.allSubcategories ?? []
  const hasFeaturedProducts = catalogData?.hasFeaturedProducts ?? false
  const catalogPath = useMemo(
    () =>
      company
        ? resolveCatalogEntryPath(
            company,
            branding?.catalogSettings,
            hasFeaturedProducts,
            categories,
            allSubcategories,
          )
        : '',
    [company, branding?.catalogSettings, hasFeaturedProducts, categories, allSubcategories],
  )
  const contactPath = `${base}/contacto`
  const cartPath = `${base}/carrito`
  const isCatalog =
    pathname === catalogPath ||
    pathname.startsWith(`${catalogPath}/producto/`) ||
    pathname.startsWith(`${catalogPath}/categoria/`)
  const isContact = pathname === contactPath
  const isCart = pathname === cartPath || pathname.startsWith(`${cartPath}/`)
  const cartBadge = formatCartBadge(totalItems)

  const storeName = branding?.store_name || company || 'Tienda'
  const { categoryId, subcategoryId, sortBy } = catalogSelection
  const catalogDefaults = resolveCatalogDefaults(
    branding?.catalogSettings ?? null,
    hasFeaturedProducts,
    categories,
  )
  const hasActiveFilters = countActiveFilters(categoryId, subcategoryId, sortBy, {
    categoryId: catalogDefaults.defaultCategoryId,
    sort: catalogDefaults.defaultSort,
  })

  const goCatalog = () => {
    if (!isCatalog) router.push(catalogPath)
  }

  return (
    <aside
      className="hidden md:flex md:w-[15rem] lg:w-[16rem] md:h-dvh md:sticky md:top-0 shrink-0 flex-col border-r border-neutral-200/90 bg-gradient-to-b from-neutral-50 via-neutral-50 to-neutral-100/50 overflow-y-auto"
      aria-label="Navegación de la tienda"
    >
      <div className="flex min-h-full flex-col">
        <div className="border-b border-neutral-200/80 px-4 py-4">
          <Link href={catalogPath} className="flex items-center gap-2.5 no-underline group min-w-0">
            {branding?.logo ? (
              <span className="flex h-10 w-10 shrink-0 overflow-hidden rounded-lg bg-white shadow-sm ring-1 ring-neutral-200/80">
                <img src={branding.logo} alt="" className="h-full w-full object-contain p-0.5" />
              </span>
            ) : (
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[var(--store-primary)] text-sm font-bold text-white shadow-sm">
                {storeName.charAt(0).toUpperCase()}
              </span>
            )}
            <span className="font-display text-sm font-semibold leading-tight text-neutral-900 truncate group-hover:text-[var(--store-primary)] transition-colors">
              {storeName}
            </span>
          </Link>
        </div>

        <nav className="px-3 py-3 space-y-1 border-b border-neutral-200/80" aria-label="Secciones">
          <SidebarNavLink
            to={catalogPath}
            active={isCatalog}
            icon={<SfIconHome size="sm" />}
            label="Catálogo"
          />
          <SidebarNavLink
            to={contactPath}
            active={isContact}
            icon={<SfIconContactSupport size="sm" />}
            label="Contacto"
          />
          <SidebarNavLink
            to={cartPath}
            active={isCart}
            icon={<SfIconShoppingCart size="sm" />}
            label="Carrito"
            badge={cartBadge}
          />
        </nav>

        <div className="flex-1 overflow-y-auto px-3 py-4">
          <section>
            <h3 className="text-[11px] font-semibold uppercase tracking-wider text-neutral-400 mb-2 px-1">
              Ordenar
            </h3>
            <div className="space-y-0.5 rounded-xl bg-white/50 p-1 ring-1 ring-neutral-200/60">
              {SORT_OPTIONS.map((opt) => {
                const active = sortBy === opt.value
                return (
                  <button
                    key={opt.value}
                    type="button"
                    className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm transition-colors ${
                      active
                        ? 'bg-[var(--store-primary)]/10 font-medium text-neutral-900'
                        : 'text-neutral-600 hover:bg-white hover:text-neutral-900'
                    }`}
                    onClick={() => {
                      setCatalogSort(opt.value)
                      goCatalog()
                    }}
                  >
                    <span className="pr-2 leading-snug">{opt.label}</span>
                    {active ? (
                      <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--store-primary)]" aria-hidden />
                    ) : null}
                  </button>
                )
              })}
            </div>
          </section>
        </div>

        {hasActiveFilters ? (
          <div className="border-t border-neutral-200/80 p-3">
            <button
              type="button"
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-neutral-200 bg-white px-3 py-2.5 text-sm font-medium text-neutral-700 transition-colors hover:border-neutral-300 hover:bg-neutral-50"
              onClick={() => {
                clearCatalogFilters()
                router.push(
                  catalogCategoryPath(
                    company,
                    catalogDefaults.defaultCategoryId,
                    catalogData?.categories ?? [],
                    null,
                    catalogData?.allSubcategories ?? [],
                  ),
                )
              }}
            >
              <SfIconDelete className="text-neutral-500" />
              Limpiar filtros
            </button>
          </div>
        ) : null}
      </div>
    </aside>
  )
}
