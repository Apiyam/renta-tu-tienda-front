'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useParams, usePathname, useRouter } from 'next/navigation'
import { StoreLoaderBar } from '../components/store/StoreLoader'
import { fetchCategories, fetchProducts, fetchSubcategories } from '../lib/api'
import { useCart } from '../lib/cart'
import type { Category, Product, Subcategory } from '../lib/types'
import { CategoryScroller } from '../components/store/CategoryScroller'
import { SubcategoryScroller } from '../components/store/SubcategoryScroller'
import { StoreCatalogCategoryNav } from '../components/store/StoreCatalogCategoryNav'
import { ProductGrid } from '../components/store/ProductGrid'
import { StoreFilterFab } from '../components/store/StoreFilterFab'
import { resolveHeaderLayout } from '../lib/headerConfig'
import { FEATURED_CATEGORY_ID, isRealCategoryId } from '../lib/catalogFilters'
import { loadCatalogListState, productDetailPath, saveCatalogListState } from '../lib/catalogNavigation'
import { sortByCatalogPriority } from '../lib/catalogOrder'
import { resolveCatalogDefaults } from '../lib/catalogSettings'
import {
  ALL_CATEGORY_SLUG,
  catalogCategoryPath,
  parseCatalogCategoryRoute,
  resolveCategoryIdFromSlug,
  resolveSubcategoryIdFromSlug,
} from '../lib/catalogSlugs'
import { StoreFiltersDrawer } from '../components/store/StoreFiltersDrawer'
import { ErrorAlert, LoadingState } from '../components/ui/StatusBlocks'
import {
  countActiveFilters,
  groupProductsByCategory,
  sortProducts,
  type ProductCategorySection,
} from '../lib/sortProducts'
import { useStoreShell } from '../lib/storeShell'
import { StoreOpenYourStoreCta } from '../components/store/StoreOpenYourStoreCta'
import { useMediaQuery } from '../hooks/useMediaQuery'

function resolveCatalogTitle(
  search: string,
  selectedCategoryId: number | null,
  categories: Category[],
): string {
  const q = search.trim()
  if (q) return `Resultados para «${q}»`
  if (selectedCategoryId === FEATURED_CATEGORY_ID) return 'Destacados'
  if (isRealCategoryId(selectedCategoryId)) {
    return categories.find((c) => c.id === selectedCategoryId)?.name ?? 'Catálogo'
  }
  return 'Todos los productos'
}

function resolveProductCount(
  groupedSections: ProductCategorySection[] | undefined,
  products: Product[],
): number {
  if (groupedSections?.length) {
    return groupedSections.reduce((sum, section) => sum + section.products.length, 0)
  }
  return products.length
}

export function StorePage() {
  const {
    company,
    branding,
    setCatalogHeader,
    setCatalogData,
    catalogData,
    catalogSelection,
    setCatalogSelection,
    setCatalogSearch,
    setCatalogSort,
    clearCatalogFilters,
    showToast,
  } = useStoreShell()
  const router = useRouter()
  const pathname = usePathname()
  const params = useParams<{ categorySlug?: string; subcategorySlug?: string }>()
  const routeFromPath = useMemo(
    () => (company ? parseCatalogCategoryRoute(pathname, company) : null),
    [pathname, company],
  )
  const categorySlug = params.categorySlug ?? routeFromPath?.categorySlug
  const subcategorySlug = params.subcategorySlug ?? routeFromPath?.subcategorySlug
  const { addItem } = useCart()
  const isDesktop = useMediaQuery('(min-width: 768px)')
  const hasCachedCatalog = Boolean(catalogData?.categories.length)
  const [loading, setLoading] = useState(!hasCachedCatalog)
  const [error, setError] = useState<string | null>(null)
  const [categories, setCategories] = useState<Category[]>(() => catalogData?.categories ?? [])
  const [allSubcategories, setAllSubcategories] = useState<Subcategory[]>(
    () => catalogData?.allSubcategories ?? [],
  )
  const [allProducts, setAllProducts] = useState<Product[]>([])
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [filtersInView, setFiltersInView] = useState(true)
  const filtersAnchorRef = useRef<HTMLDivElement>(null)
  const catalogScrollRef = useRef<HTMLDivElement>(null)
  const catalogRestoredRef = useRef(false)
  const defaultCategoryAppliedRef = useRef(false)

  const { categoryId: selectedCategoryId, subcategoryId: selectedSubcategoryId, sortBy, search } =
    catalogSelection

  const loadData = useCallback(async () => {
    if (!company) {
      setError('URL de tienda inválida')
      setLoading(false)
      return
    }
    setLoading(true)
    setError(null)
    try {
      const [cats, subs, products] = await Promise.all([
        fetchCategories(company),
        fetchSubcategories(company),
        fetchProducts(company),
      ])
      setCategories(cats)
      setAllSubcategories(subs)
      setAllProducts(products)
      setCatalogData({
        categories: cats,
        allSubcategories: subs,
        hasFeaturedProducts: products.some((p) => p.featured),
      })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al cargar la tienda')
    } finally {
      setLoading(false)
    }
  }, [company, setCatalogData])

  useEffect(() => {
    loadData()
  }, [loadData])

  const hasFeaturedProducts = useMemo(
    () => allProducts.some((p) => p.featured),
    [allProducts],
  )

  const catalogDefaults = useMemo(
    () =>
      resolveCatalogDefaults(
        branding?.catalogSettings ?? null,
        hasFeaturedProducts,
        categories,
      ),
    [branding?.catalogSettings, hasFeaturedProducts, categories],
  )

  const goToCategory = useCallback(
    (categoryId: number | null, subcategoryId: number | null = null) => {
      if (!company) return
      setCatalogSelection({ categoryId, subcategoryId })
      router.push(
        catalogCategoryPath(company, categoryId, categories, subcategoryId, allSubcategories),
      )
      catalogScrollRef.current?.scrollTo({ top: 0, behavior: 'instant' })
    },
    [company, categories, allSubcategories, router, setCatalogSelection],
  )

  const handleCategorySelect = useCallback(
    (categoryId: number | null) => {
      goToCategory(categoryId, null)
    },
    [goToCategory],
  )

  const handleSubcategorySelect = useCallback(
    (subcategoryId: number | null) => {
      goToCategory(selectedCategoryId, subcategoryId)
    },
    [goToCategory, selectedCategoryId],
  )

  const handleClearFilters = useCallback(() => {
    clearCatalogFilters()
    if (!company) return
    router.push(
      catalogCategoryPath(
        company,
        catalogDefaults.defaultCategoryId,
        categories,
        null,
        allSubcategories,
      ),
    )
  }, [clearCatalogFilters, company, router, catalogDefaults, categories, allSubcategories])

  useEffect(() => {
    if (loading || !company || catalogRestoredRef.current) return
    const saved = loadCatalogListState(company)
    if (!saved) return

    catalogRestoredRef.current = true
    defaultCategoryAppliedRef.current = true
    setCatalogSelection({
      search: saved.search,
      sortBy: saved.sortBy,
    })

    if (!categorySlug && saved.categoryId !== null) {
      router.replace(
        catalogCategoryPath(
          company,
          saved.categoryId,
          categories,
          saved.subcategoryId,
          allSubcategories,
        ),
      )
    }

    requestAnimationFrame(() => {
      window.scrollTo({ top: saved.scrollY, left: 0, behavior: 'instant' })
    })
  }, [
    loading,
    company,
    categorySlug,
    categories,
    allSubcategories,
    router,
    setCatalogSelection,
  ])

  useEffect(() => {
    if (loading || !company) return

    if (!categorySlug) {
      if (!defaultCategoryAppliedRef.current) {
        if (catalogRestoredRef.current) return
        defaultCategoryAppliedRef.current = true
        setCatalogSelection({ sortBy: catalogDefaults.defaultSort })
        if (catalogDefaults.defaultCategoryId !== null) {
          router.replace(
            catalogCategoryPath(
              company,
              catalogDefaults.defaultCategoryId,
              categories,
              null,
              allSubcategories,
            ),
          )
        }
        return
      }
      setCatalogSelection({ categoryId: null, subcategoryId: null })
      return
    }

    const categoryId = resolveCategoryIdFromSlug(categorySlug, categories)
    if (categoryId === undefined) {
      showToast('Categoría no encontrada')
      router.replace(
        catalogCategoryPath(company, null, categories, null, allSubcategories),
      )
      return
    }

    let subcategoryId: number | null = null
    if (subcategorySlug && isRealCategoryId(categoryId)) {
      const siblings = allSubcategories.filter((s) => s.category_id === categoryId)
      const subId = resolveSubcategoryIdFromSlug(subcategorySlug, siblings)
      if (subId === undefined) {
        showToast('Subcategoría no encontrada')
        router.replace(
          catalogCategoryPath(company, categoryId, categories, null, allSubcategories),
        )
        return
      }
      subcategoryId = subId
    }

    defaultCategoryAppliedRef.current = true
    setCatalogSelection({ categoryId, subcategoryId })
  }, [
    loading,
    company,
    categorySlug,
    subcategorySlug,
    categories,
    allSubcategories,
    catalogDefaults,
    router,
    setCatalogSelection,
    showToast,
  ])

  const openProduct = (product: Product) => {
    if (!company) return
    saveCatalogListState(company, {
      scrollY: window.scrollY,
      categoryId: selectedCategoryId,
      subcategoryId: selectedSubcategoryId,
      search,
      sortBy,
    })
    router.push(productDetailPath(company, product.id))
  }

  const handleAddToCart = (product: Product) => {
    addItem(product)
    showToast('Producto añadido al carrito')
  }

  useEffect(() => {
    const el = filtersAnchorRef.current
    if (!el || loading || isDesktop) return

    const observer = new IntersectionObserver(
      ([entry]) => setFiltersInView(entry.isIntersecting),
      { threshold: 0, rootMargin: '-80px 0px 0px 0px' },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [loading, categories.length, allSubcategories.length, isDesktop])

  const isAllCategoriesView =
    selectedCategoryId === null && search.trim().length === 0

  const filteredProducts = useMemo(() => {
    let list = allProducts
    const q = search.trim().toLowerCase()

    if (q) {
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          (p.description?.toLowerCase().includes(q) ?? false),
      )
      return sortProducts(list, sortBy)
    }

    if (selectedCategoryId === FEATURED_CATEGORY_ID) {
      list = list.filter((p) => p.featured)
    } else if (isRealCategoryId(selectedCategoryId)) {
      list = list.filter((p) => p.brand_id === selectedCategoryId)
      if (selectedSubcategoryId) {
        list = list.filter((p) => p.subcategory_id === selectedSubcategoryId)
      }
    }

    return sortProducts(list, sortBy)
  }, [allProducts, selectedCategoryId, selectedSubcategoryId, search, sortBy])

  const groupedSections = useMemo(() => {
    if (!isAllCategoriesView) return undefined
    return groupProductsByCategory(allProducts, categories, sortBy)
  }, [isAllCategoriesView, allProducts, categories, sortBy])

  const activeFilterCount = countActiveFilters(
    selectedCategoryId,
    selectedSubcategoryId,
    sortBy,
    {
      categoryId: catalogDefaults.defaultCategoryId,
      sort: catalogDefaults.defaultSort,
    },
  )

  const visibleSubcategories = useMemo(() => {
    if (!isRealCategoryId(selectedCategoryId)) return []
    return sortByCatalogPriority(
      allSubcategories.filter((s) => s.category_id === selectedCategoryId),
    )
  }, [allSubcategories, selectedCategoryId])

  const headerLayout = resolveHeaderLayout(branding?.theme?.header)
  const showHeaderFilterBar =
    !isDesktop && headerLayout.filterMode === 'bar' && !filtersInView
  const showFloatingFilter = !isDesktop && headerLayout.filterMode === 'floating'

  const catalogTitle = resolveCatalogTitle(search, selectedCategoryId, categories)
  const productCount = resolveProductCount(groupedSections, filteredProducts)

  useEffect(() => {
    setCatalogHeader({
      search,
      onSearchChange: setCatalogSearch,
      showFilterButton: showHeaderFilterBar,
      filterActiveCount: activeFilterCount,
      onFilterClick: () => setFiltersOpen(true),
    })
    return () => setCatalogHeader(null)
  }, [
    search,
    showHeaderFilterBar,
    activeFilterCount,
    setCatalogHeader,
    setCatalogSearch,
  ])

  if (loading) {
    return (
      <>
        <StoreLoaderBar />
        <LoadingState label="Cargando catálogo..." />
      </>
    )
  }

  const filterProps = {
    categories,
    subcategories: visibleSubcategories,
    hasFeaturedProducts,
    selectedCategoryId,
    selectedSubcategoryId,
    sortBy,
    onCategorySelect: handleCategorySelect,
    onSubcategorySelect: handleSubcategorySelect,
    onSortChange: setCatalogSort,
    onClearFilters: handleClearFilters,
  filterDefaults: {
    categoryId: catalogDefaults.defaultCategoryId,
    sort: catalogDefaults.defaultSort,
  },
  }

  return (
    <>
      {showFloatingFilter ? (
        <StoreFilterFab
          activeCount={activeFilterCount}
          primaryColor={branding?.theme?.primaryColor}
          onPrimaryColor={branding?.theme?.tertiaryFontColor}
          onClick={() => setFiltersOpen(true)}
        />
      ) : null}

      {error ? <ErrorAlert message={error} onRetry={loadData} /> : null}

      {!error ? (
        <div className="flex min-h-0 flex-col md:h-full md:bg-white">
          <div ref={filtersAnchorRef} className="shrink-0 md:hidden">
            <CategoryScroller
              categories={categories}
              selectedId={selectedCategoryId}
              hasFeaturedProducts={hasFeaturedProducts}
              onSelect={handleCategorySelect}
            />
            {visibleSubcategories.length > 0 ? (
              <SubcategoryScroller
                subcategories={visibleSubcategories}
                selectedId={selectedSubcategoryId}
                onSelect={handleSubcategorySelect}
              />
            ) : null}
          </div>

          <StoreCatalogCategoryNav
            categories={categories}
            allSubcategories={allSubcategories}
            hasFeaturedProducts={hasFeaturedProducts}
            selectedCategoryId={selectedCategoryId}
            selectedSubcategoryId={selectedSubcategoryId}
            onCategorySelect={handleCategorySelect}
            onSubcategorySelect={handleSubcategorySelect}
            onNavigate={goToCategory}
          />

          <div className="hidden md:flex shrink-0 items-end justify-between gap-4 border-b border-neutral-100 px-6 py-3">
            <div className="min-w-0">
              <h1 className="font-display text-lg font-semibold text-neutral-900">{catalogTitle}</h1>
              {selectedSubcategoryId && visibleSubcategories.length > 0 ? (
                <p className="text-sm text-neutral-500 mt-0.5">
                  {visibleSubcategories.find((s) => s.id === selectedSubcategoryId)?.name}
                </p>
              ) : (
                <p className="text-sm text-neutral-500 mt-0.5">
                  {productCount} {productCount === 1 ? 'producto' : 'productos'}
                </p>
              )}
            </div>
          </div>

          <div ref={catalogScrollRef} className="flex-1 min-h-0 md:overflow-y-auto">
            <ProductGrid
              products={groupedSections ? [] : filteredProducts}
              groupedSections={groupedSections}
              storeLogo={branding?.logo}
              onAdd={handleAddToCart}
              onOpen={openProduct}
            />
            <div className="hidden md:block mt-2">
              <StoreOpenYourStoreCta variant="footer" />
            </div>
          </div>
        </div>
      ) : null}

      <StoreFiltersDrawer
        open={filtersOpen}
        onClose={() => setFiltersOpen(false)}
        {...filterProps}
      />
    </>
  )
}
