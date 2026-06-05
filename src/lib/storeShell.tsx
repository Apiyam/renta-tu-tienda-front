import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import type { PaymentMethod, ShippingMethod } from './types'
import type { StoreBranding } from './storeCatalog'

export type StoreCatalogHeaderConfig = {
  search: string
  onSearchChange: (value: string) => void
  showFilterButton?: boolean
  filterActiveCount?: number
  onFilterClick?: () => void
}

type StoreShellContextValue = {
  company: string
  branding: StoreBranding | null
  brandingLoading: boolean
  brandingError: string | null
  reloadBranding: () => Promise<void>
  catalogHeader: StoreCatalogHeaderConfig | null
  setCatalogHeader: (config: StoreCatalogHeaderConfig | null) => void
  cartOpen: boolean
  setCartOpen: (open: boolean) => void
  checkoutOpen: boolean
  setCheckoutOpen: (open: boolean) => void
  paymentMethods: PaymentMethod[]
  shippingMethods: ShippingMethod[]
  toastMessage: string | null
  showToast: (message: string) => void
  dismissToast: () => void
}

const StoreShellContext = createContext<StoreShellContextValue | null>(null)

export function StoreShellProvider({
  company,
  branding,
  brandingLoading,
  brandingError,
  reloadBranding,
  paymentMethods,
  shippingMethods,
  children,
}: {
  company: string
  branding: StoreBranding | null
  brandingLoading: boolean
  brandingError: string | null
  reloadBranding: () => Promise<void>
  paymentMethods: PaymentMethod[]
  shippingMethods: ShippingMethod[]
  children: ReactNode
}) {
  const [catalogHeader, setCatalogHeader] = useState<StoreCatalogHeaderConfig | null>(null)
  const [cartOpen, setCartOpen] = useState(false)
  const [checkoutOpen, setCheckoutOpen] = useState(false)
  const [toastMessage, setToastMessage] = useState<string | null>(null)

  const showToast = useCallback((message: string) => {
    setToastMessage(message)
  }, [])

  const dismissToast = useCallback(() => {
    setToastMessage(null)
  }, [])

  const value = useMemo<StoreShellContextValue>(
    () => ({
      company,
      branding,
      brandingLoading,
      brandingError,
      reloadBranding,
      catalogHeader,
      setCatalogHeader,
      cartOpen,
      setCartOpen,
      checkoutOpen,
      setCheckoutOpen,
      paymentMethods,
      shippingMethods,
      toastMessage,
      showToast,
      dismissToast,
    }),
    [
      company,
      branding,
      brandingLoading,
      brandingError,
      reloadBranding,
      catalogHeader,
      cartOpen,
      checkoutOpen,
      paymentMethods,
      shippingMethods,
      toastMessage,
      showToast,
      dismissToast,
    ],
  )

  return <StoreShellContext.Provider value={value}>{children}</StoreShellContext.Provider>
}

export function useStoreShell() {
  const ctx = useContext(StoreShellContext)
  if (!ctx) {
    throw new Error('useStoreShell debe usarse dentro de StoreLayout')
  }
  return ctx
}
