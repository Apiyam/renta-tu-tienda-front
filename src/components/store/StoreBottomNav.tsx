'use client'

import { useMemo, type ReactNode } from 'react'
import { SfIconHome, SfIconContactSupport, SfIconShoppingCart } from '@storefront-ui/react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useCart } from '../../lib/cart'
import { formatCartBadge } from '../../lib/cartBadge'
import { resolveCatalogEntryPath } from '../../lib/catalogEntry'
import { useStoreShell } from '../../lib/storeShell'

function whatsappUrl(phone: string) {
  const digits = phone.replace(/\D/g, '')
  return digits ? `https://wa.me/${digits}` : ''
}

function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden>
      <path
        fill="currentColor"
        d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.435 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"
      />
    </svg>
  )
}

function NavIcon({
  active,
  children,
  className = '',
}: {
  active?: boolean
  children: ReactNode
  className?: string
}) {
  return (
    <span
      className={`inline-flex h-10 w-10 items-center justify-center rounded-lg transition-colors ${
        active ? 'store-nav-active' : 'text-neutral-500'
      } ${className}`}
    >
      {children}
    </span>
  )
}

interface StoreBottomNavProps {
  companySlug?: string
  whatsapp?: string | null
  showWhatsApp?: boolean
  onCartClick?: () => void
}

export function StoreBottomNav({
  companySlug,
  whatsapp,
  showWhatsApp = false,
  onCartClick,
}: StoreBottomNavProps) {
  const pathname = usePathname()
  const { branding, catalogData } = useStoreShell()
  const { totalItems } = useCart()
  const base = companySlug ? `/${companySlug}` : ''
  const categories = catalogData?.categories ?? []
  const allSubcategories = catalogData?.allSubcategories ?? []
  const hasFeaturedProducts = catalogData?.hasFeaturedProducts ?? false
  const catalogPath = useMemo(
    () =>
      companySlug
        ? resolveCatalogEntryPath(
            companySlug,
            branding?.catalogSettings,
            hasFeaturedProducts,
            categories,
            allSubcategories,
          )
        : '',
    [companySlug, branding?.catalogSettings, hasFeaturedProducts, categories, allSubcategories],
  )
  const contactPath = `${base}/contacto`
  const isCatalog =
    pathname === catalogPath ||
    pathname.startsWith(`${base}/producto/`) ||
    pathname.startsWith(`${base}/categoria/`)
  const isContact = pathname === contactPath
  const cartBadge = formatCartBadge(totalItems)
  const wa = showWhatsApp && whatsapp ? whatsappUrl(whatsapp) : ''

  const navItemClass = 'flex flex-col items-center gap-0.5 flex-1 min-w-0 max-w-[88px]'

  const itemCount = 2 + (onCartClick ? 1 : 0) + (wa ? 1 : 0)

  return (
    <nav className="fixed bottom-0 inset-x-0 z-20 bg-white border-t border-neutral-200 pb-[env(safe-area-inset-bottom)] md:hidden">
      <div
        className="grid items-center h-16 max-w-lg md:max-w-none lg:max-w-7xl mx-auto px-2 md:px-6"
        style={{ gridTemplateColumns: `repeat(${itemCount}, minmax(0, 1fr))` }}
      >
        <Link href={catalogPath} className={`${navItemClass} no-underline`} aria-label="Catálogo">
          <NavIcon active={isCatalog}>
            <SfIconHome />
          </NavIcon>
          <span
            className={`typography-text-xs truncate w-full text-center ${isCatalog ? 'store-nav-active font-medium' : 'text-neutral-500'}`}
          >
            Catálogo
          </span>
        </Link>

        <Link href={contactPath} className={`${navItemClass} no-underline`} aria-label="Contacto">
          <NavIcon active={isContact}>
            <SfIconContactSupport />
          </NavIcon>
          <span
            className={`typography-text-xs truncate w-full text-center leading-tight ${isContact ? 'store-nav-active font-medium' : 'text-neutral-500'}`}
          >
            Contacto
          </span>
        </Link>

        {onCartClick ? (
          <button
            type="button"
            className={`${navItemClass} text-neutral-500 relative border-0 bg-transparent cursor-pointer p-0`}
            aria-label="Carrito"
            onClick={onCartClick}
          >
            <NavIcon>
              <SfIconShoppingCart />
            </NavIcon>
            {cartBadge ? (
              <span className="absolute top-0 right-2 rounded-full min-w-[22px] h-[22px] flex items-center justify-center px-1.5 store-cart-badge font-bold leading-none">
                {cartBadge}
              </span>
            ) : null}
            <span className="typography-text-xs truncate w-full text-center">Carrito</span>
          </button>
        ) : null}

        {wa ? (
          <a
            href={wa}
            target="_blank"
            rel="noreferrer"
            className={`${navItemClass} text-neutral-500 no-underline`}
            aria-label="WhatsApp"
          >
            <NavIcon className="text-[#25D366]">
              <WhatsAppIcon className="w-6 h-6" />
            </NavIcon>
            <span className="typography-text-xs truncate w-full text-center">WhatsApp</span>
          </a>
        ) : null}
      </div>
    </nav>
  )
}
