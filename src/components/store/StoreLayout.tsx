import { useCallback, useEffect, useState } from 'react'
import { Outlet, useParams } from 'react-router-dom'
import { StoreLoaderBar } from './StoreLoader'
import { StoreHeader } from './StoreHeader'
import { StoreBottomNav } from './StoreBottomNav'
import { CartDrawer } from './CartDrawer'
import { CheckoutModal } from './CheckoutModal'
import { StoreToast } from './StoreToast'
import { LoadingState } from '../ui/StatusBlocks'
import { fetchCheckoutConfig, fetchStoreBranding } from '../../lib/api'
import { applyStoreTheme } from '../../lib/theme'
import type { StoreBranding } from '../../lib/storeCatalog'
import type { PaymentMethod, ShippingMethod } from '../../lib/types'
import { StoreShellProvider, useStoreShell } from '../../lib/storeShell'

function StoreLayoutFrame() {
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

  if (brandingLoading) {
    return (
      <section className="min-h-dvh flex flex-col store-page-bg max-w-lg mx-auto shadow-xl">
        <StoreLoaderBar />
        <LoadingState label="Cargando tienda..." />
      </section>
    )
  }

  return (
    <section className="min-h-dvh flex flex-col store-page-bg max-w-lg mx-auto shadow-xl pb-24">
      <StoreHeader
        storeName={branding?.store_name || company || 'Tienda'}
        tagline={branding?.tagline}
        storeDescription={branding?.description}
        logo={branding?.logo}
        theme={branding?.theme}
        companySlug={company}
        search={catalogHeader?.search}
        onSearchChange={catalogHeader?.onSearchChange}
        showFilterButton={catalogHeader?.showFilterButton}
        filterActiveCount={catalogHeader?.filterActiveCount}
        onFilterClick={catalogHeader?.onFilterClick}
      />

      <Outlet />

      <StoreBottomNav
        companySlug={company}
        whatsapp={branding?.whatsapp}
        showWhatsApp={branding?.theme?.showWhatsAppNav}
        onCartClick={() => setCartOpen(true)}
      />

      <StoreToast message={toastMessage} onDismiss={dismissToast} />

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
    </section>
  )
}

export function StoreLayout() {
  const { company } = useParams<{ company: string }>()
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
      <StoreLayoutFrame />
    </StoreShellProvider>
  )
}
