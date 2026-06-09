'use client'

import { useCallback, useEffect, useState, type ReactNode } from 'react'
import { usePathname, useParams } from 'next/navigation'
import { StoreLoaderBar } from './StoreLoader'
import { StoreHeader } from './StoreHeader'
import { StoreBottomNav } from './StoreBottomNav'
import { StoreSidebar } from './StoreSidebar'
import { CartDrawer } from './CartDrawer'
import { CheckoutModal } from './CheckoutModal'
import { StoreToast } from './StoreToast'
import { StoreOpenYourStoreCta } from './StoreOpenYourStoreCta'
import { LoadingState } from '../ui/StatusBlocks'
import { fetchCheckoutConfig, fetchStoreBranding } from '../../lib/api'
import { applyStoreTheme } from '../../lib/theme'
import type { StoreBranding } from '../../lib/storeCatalog'
import type { PaymentMethod, ShippingMethod } from '../../lib/types'
import { StoreShellProvider, useStoreShell } from '../../lib/storeShell'
import { useMediaQuery } from '../../hooks/useMediaQuery'

const STORE_SHELL_CLASS =
  'store-shell w-full max-w-lg mx-auto shadow-xl md:max-w-none md:w-full lg:max-w-7xl md:shadow-2xl md:border-x md:border-neutral-200/80'

function StoreLayoutFrame({ children }: { children: ReactNode }) {
  const {
    company,
    branding,
    brandingLoading,
    catalogHeader,
    cartOpen,
    setCartOpen,
    checkoutOpen,
    setCheckoutOpen,
    paymentMethods,
    shippingMethods,
    toastMessage,
    dismissToast,
  } = useStoreShell()
  const isDesktop = useMediaQuery('(min-width: 768px)')
  const pathname = usePathname()
  const isContactPage = pathname.endsWith('/contacto')

  if (brandingLoading) {
    return (
      <div className="min-h-dvh md:bg-neutral-200">
        <section className={`min-h-dvh flex flex-col store-page-bg ${STORE_SHELL_CLASS}`}>
          <StoreLoaderBar />
          <LoadingState label="Cargando tienda..." />
        </section>
      </div>
    )
  }

  return (
    <div className="min-h-dvh md:bg-neutral-200">
      <section className={`min-h-dvh md:h-dvh md:max-h-dvh md:overflow-hidden flex flex-col md:flex-row store-page-bg ${STORE_SHELL_CLASS} pb-24 md:pb-0`}>
        <StoreSidebar />

        <div className="flex min-w-0 flex-1 flex-col min-h-0 md:h-dvh md:overflow-hidden">
          <StoreHeader
            storeName={branding?.store_name || company || 'Tienda'}
            tagline={branding?.tagline}
            logo={branding?.logo}
            theme={branding?.theme}
            companySlug={company}
            search={catalogHeader?.search}
            onSearchChange={catalogHeader?.onSearchChange}
            showFilterButton={catalogHeader?.showFilterButton}
            filterActiveCount={catalogHeader?.filterActiveCount}
            onFilterClick={catalogHeader?.onFilterClick}
          />

          <main className="flex-1 min-h-0 flex flex-col md:overflow-hidden">
            {children}
            {!isContactPage ? (
              <div className="md:hidden">
                <StoreOpenYourStoreCta variant="footer" />
              </div>
            ) : null}
          </main>

          <StoreBottomNav
            companySlug={company}
            whatsapp={branding?.whatsapp}
            showWhatsApp={branding?.theme?.showWhatsAppNav}
            onCartClick={() => {
              if (isDesktop) return
              setCartOpen(true)
            }}
          />
        </div>

      <StoreToast message={toastMessage} onDismiss={dismissToast} />

      {!isDesktop ? (
        <>
          <CartDrawer
            open={cartOpen}
            storeLogo={branding?.logo}
            onClose={() => setCartOpen(false)}
            onCheckout={() => {
              setCartOpen(false)
              setCheckoutOpen(true)
            }}
          />
          <CheckoutModal
            open={checkoutOpen}
            onClose={() => setCheckoutOpen(false)}
            storeName={branding?.store_name || company || 'Tienda'}
            businessId={branding?.id || 0}
            businessWhatsapp={branding?.whatsapp ?? null}
            paymentMethods={paymentMethods}
            shippingMethods={shippingMethods}
            onSuccess={() => setCheckoutOpen(false)}
          />
        </>
      ) : null}
      </section>
    </div>
  )
}

export function StoreLayout({ children }: { children: ReactNode }) {
  const params = useParams<{ company: string }>()
  const company = params.company
  const [branding, setBranding] = useState<StoreBranding | null>(null)
  const [brandingLoading, setBrandingLoading] = useState(true)
  const [brandingError, setBrandingError] = useState<string | null>(null)
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([])
  const [shippingMethods, setShippingMethods] = useState<ShippingMethod[]>([])

  const reloadBranding = useCallback(async () => {
    if (!company) {
      setBrandingError('URL de tienda inválida')
      setBrandingLoading(false)
      return
    }
    setBrandingLoading(true)
    setBrandingError(null)
    try {
      const [brand, checkout] = await Promise.all([
        fetchStoreBranding(company),
        fetchCheckoutConfig(company),
      ])
      setBranding(brand)
      applyStoreTheme(brand.theme)
      setPaymentMethods(checkout.paymentMethods)
      setShippingMethods(checkout.shippingMethods)
    } catch (err) {
      setBrandingError(err instanceof Error ? err.message : 'Error al cargar la tienda')
    } finally {
      setBrandingLoading(false)
    }
  }, [company])

  useEffect(() => {
    reloadBranding()
  }, [reloadBranding])

  if (!company) {
    return (
      <section className="min-h-dvh flex flex-col store-page-bg p-4">
        <p className="typography-text-sm text-neutral-600">URL de tienda inválida</p>
      </section>
    )
  }

  return (
    <StoreShellProvider
      company={company}
      branding={branding}
      brandingLoading={brandingLoading}
      brandingError={brandingError}
      reloadBranding={reloadBranding}
      paymentMethods={paymentMethods}
      shippingMethods={shippingMethods}
    >
      <StoreLayoutFrame>{children}</StoreLayoutFrame>
    </StoreShellProvider>
  )
}
