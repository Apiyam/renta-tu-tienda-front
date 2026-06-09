'use client'

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import type { Category, PaymentMethod, ShippingMethod, Subcategory } from './types'
import type { StoreBranding } from './storeCatalog'
import type { ProductSort } from './sortProducts'
import { resolveCatalogDefaults } from './catalogSettings'

export type StoreCatalogHeaderConfig = {
  search: string
  onSearchChange: (value: string) => void
  showFilterButton?: boolean
  filterActiveCount?: number
  onFilterClick?: () => void
}

export type StoreCatalogData = {
  categories: Category[]
  allSubcategories: Subcategory[]
  hasFeaturedProducts: boolean
}

export type StoreCatalogSelection = {
  categoryId: number | null
  subcategoryId: number | null
  sortBy: ProductSort
  search: string
}

const DEFAULT_CATALOG_SELECTION: StoreCatalogSelection = {
  categoryId: null,
  subcategoryId: null,
  sortBy: 'price_asc',
  search: '',
}

export type StoreShareEnrichment = {
  productName?: string | null
}

type StoreShellContextValue = {
  company: string
  branding: StoreBranding | null
  brandingLoading: boolean
  brandingError: string | null
  reloadBranding: () => Promise<void>
  shareEnrichment: StoreShareEnrichment
  setShareEnrichment: (patch: StoreShareEnrichment) => void
  clearShareEnrichment: () => void
  catalogHeader: StoreCatalogHeaderConfig | null
  setCatalogHeader: (config: StoreCatalogHeaderConfig | null) => void
  catalogData: StoreCatalogData | null
  setCatalogData: (data: StoreCatalogData | null) => void
  catalogSelection: StoreCatalogSelection
  setCatalogSelection: (patch: Partial<StoreCatalogSelection>) => void
  selectCatalogCategory: (categoryId: number | null) => void
  selectCatalogSubcategory: (subcategoryId: number | null) => void
  setCatalogSearch: (search: string) => void
  setCatalogSort: (sortBy: ProductSort) => void
  clearCatalogFilters: () => void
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
  const [catalogData, setCatalogData] = useState<StoreCatalogData | null>(null)
  const [catalogSelection, setCatalogSelectionState] =
    useState<StoreCatalogSelection>(DEFAULT_CATALOG_SELECTION)
  const [cartOpen, setCartOpen] = useState(false)
  const [checkoutOpen, setCheckoutOpen] = useState(false)
  const [toastMessage, setToastMessage] = useState<string | null>(null)
  const [shareEnrichment, setShareEnrichmentState] = useState<StoreShareEnrichment>({})

  const setShareEnrichment = useCallback((patch: StoreShareEnrichment) => {
    setShareEnrichmentState((prev) => ({ ...prev, ...patch }))
  }, [])

  const clearShareEnrichment = useCallback(() => {
    setShareEnrichmentState({})
  }, [])

  const setCatalogSelection = useCallback((patch: Partial<StoreCatalogSelection>) => {
    setCatalogSelectionState((prev) => ({ ...prev, ...patch }))
  }, [])

  const selectCatalogCategory = useCallback((categoryId: number | null) => {
    setCatalogSelectionState((prev) => ({
      ...prev,
      categoryId,
      subcategoryId: null,
    }))
  }, [])

  const selectCatalogSubcategory = useCallback((subcategoryId: number | null) => {
    setCatalogSelectionState((prev) => ({ ...prev, subcategoryId }))
  }, [])

  const setCatalogSearch = useCallback((search: string) => {
    setCatalogSelectionState((prev) => ({ ...prev, search }))
  }, [])

  const setCatalogSort = useCallback((sortBy: ProductSort) => {
    setCatalogSelectionState((prev) => ({ ...prev, sortBy }))
  }, [])

  const clearCatalogFilters = useCallback(() => {
    const hasFeatured = catalogData?.hasFeaturedProducts ?? false
    const categories = catalogData?.categories ?? []
    const defaults = resolveCatalogDefaults(
      branding?.catalogSettings ?? null,
      hasFeatured,
      categories,
    )
    setCatalogSelectionState((prev) => ({
      ...prev,
      categoryId: defaults.defaultCategoryId,
      subcategoryId: null,
      sortBy: defaults.defaultSort,
      search: '',
    }))
  }, [branding?.catalogSettings, catalogData])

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
      shareEnrichment,
      setShareEnrichment,
      clearShareEnrichment,
      catalogHeader,
      setCatalogHeader,
      catalogData,
      setCatalogData,
      catalogSelection,
      setCatalogSelection,
      selectCatalogCategory,
      selectCatalogSubcategory,
      setCatalogSearch,
      setCatalogSort,
      clearCatalogFilters,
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
      shareEnrichment,
      setShareEnrichment,
      clearShareEnrichment,
      catalogHeader,
      catalogData,
      catalogSelection,
      setCatalogSelection,
      selectCatalogCategory,
      selectCatalogSubcategory,
      setCatalogSearch,
      setCatalogSort,
      clearCatalogFilters,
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
