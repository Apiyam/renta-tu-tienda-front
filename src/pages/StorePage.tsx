import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { StoreLoaderBar } from '../components/store/StoreLoader'
import { fetchCategories, fetchProducts, fetchSubcategories } from '../lib/api'
import { useCart } from '../lib/cart'
import type { Category, Product, Subcategory } from '../lib/types'
import { CategoryScroller } from '../components/store/CategoryScroller'
import { SubcategoryScroller } from '../components/store/SubcategoryScroller'
import { ProductGrid } from '../components/store/ProductGrid'
import { StoreFilterFab } from '../components/store/StoreFilterFab'
import { resolveHeaderLayout } from '../lib/headerConfig'
import { FEATURED_CATEGORY_ID, isRealCategoryId } from '../lib/catalogFilters'
import { loadCatalogListState, productDetailPath, saveCatalogListState } from '../lib/catalogNavigation'
import { StoreFiltersDrawer } from '../components/store/StoreFiltersDrawer'
import { ErrorAlert, LoadingState } from '../components/ui/StatusBlocks'
import { countActiveFilters, groupProductsByCategory, sortProducts, type ProductSort } from '../lib/sortProducts'
import { useStoreShell } from '../lib/storeShell'
import { StoreSeoHead } from '../components/store/StoreSeoHead'
import { buildStoreCatalogSeo } from '../lib/seo'

export function StorePage() {
  const { company, branding, setCatalogHeader, showToast } = useStoreShell()
  const navigate = useNavigate()
  const { addItem } = useCart()
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [categories, setCategories] = useState<Category[]>([])
  const [allSubcategories, setAllSubcategories] = useState<Subcategory[]>([])
  const [allProducts, setAllProducts] = useState<Product[]>([])
  const [selectedCategoryId, setSelectedCategoryId] = useState<number | null>(null)
  const [selectedSubcategoryId, setSelectedSubcategoryId] = useState<number | null>(null)
  const [search, setSearch] = useState('')
  const [sortBy, setSortBy] = useState<ProductSort>('default')
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [filtersInView, setFiltersInView] = useState(true)
  const filtersAnchorRef = useRef<HTMLDivElement>(null)
  const catalogRestoredRef = useRef(false)
  const defaultCategoryAppliedRef = useRef(false)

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
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al cargar la tienda')
    } finally {
      setLoading(false)
    }
  }, [company])

  useEffect(() => {
    loadData()
  }, [loadData])

  const hasFeaturedProducts = useMemo(
    () => allProducts.some((p) => p.featured),
    [allProducts],
  )

  useEffect(() => {
    if (loading || !company || catalogRestoredRef.current) return
    const saved = loadCatalogListState(company)
    if (!saved) return

    catalogRestoredRef.current = true
    defaultCategoryAppliedRef.current = true
    setSelectedCategoryId(saved.categoryId)
    setSelectedSubcategoryId(saved.subcategoryId)
    setSearch(saved.search)
    setSortBy(saved.sortBy)

    requestAnimationFrame(() => {
      window.scrollTo({ top: saved.scrollY, left: 0, behavior: 'instant' })
    })
  }, [loading, company])

  useEffect(() => {
    if (loading || !company || catalogRestoredRef.current || defaultCategoryAppliedRef.current) return
    defaultCategoryAppliedRef.current = true
    if (hasFeaturedProducts) {
      setSelectedCategoryId(FEATURED_CATEGORY_ID)
    }
  }, [loading, company, hasFeaturedProducts])

  useEffect(() => {
    setSelectedSubcategoryId(null)
  }, [selectedCategoryId])

  const openProduct = (product: Product) => {
    if (!company) return
    saveCatalogListState(company, {
      scrollY: window.scrollY,
      categoryId: selectedCategoryId,
      subcategoryId: selectedSubcategoryId,
      search,
      sortBy,
    })
    navigate(productDetailPath(company, product.id))
  }

  const handleAddToCart = (product: Product) => {
    addItem(product)
    showToast('Producto añadido al carrito')
  }

  const clearFilters = () => {
    setSelectedCategoryId(null)
    setSelectedSubcategoryId(null)
    setSortBy('default')
  }

  useEffect(() => {
    const el = filtersAnchorRef.current
    if (!el || loading) return

    const observer = new IntersectionObserver(
      ([entry]) => setFiltersInView(entry.isIntersecting),
      { threshold: 0, rootMargin: '-80px 0px 0px 0px' },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [loading, categories.length, allSubcategories.length])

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
  )

  const visibleSubcategories = useMemo(() => {
    if (!isRealCategoryId(selectedCategoryId)) return []
    return allSubcategories.filter((s) => s.category_id === selectedCategoryId)
  }, [allSubcategories, selectedCategoryId])

  const headerLayout = resolveHeaderLayout(branding?.theme?.header)
  const showHeaderFilterBar =
    headerLayout.filterMode === 'bar' && !filtersInView
  const showFloatingFilter = headerLayout.filterMode === 'floating'

  const seoConfig = useMemo(
    () => (company && branding ? buildStoreCatalogSeo(company, branding) : null),
    [company, branding],
  )

  useEffect(() => {
    setCatalogHeader({
      search,
      onSearchChange: setSearch,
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
  ])

  if (loading) {
    return (
      <>
        <StoreLoaderBar />
        <LoadingState label="Cargando catálogo..." />
      </>
    )
  }

  return (
    <>
      <StoreSeoHead config={seoConfig} />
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
        <>
          <div ref={filtersAnchorRef}>
            <CategoryScroller
              categories={categories}
              selectedId={selectedCategoryId}
              hasFeaturedProducts={hasFeaturedProducts}
              onSelect={setSelectedCategoryId}
            />
            {visibleSubcategories.length > 0 ? (
              <SubcategoryScroller
                subcategories={visibleSubcategories}
                selectedId={selectedSubcategoryId}
                onSelect={setSelectedSubcategoryId}
              />
            ) : null}
          </div>
          <ProductGrid
            products={groupedSections ? [] : filteredProducts}
            groupedSections={groupedSections}
            storeLogo={branding?.logo}
            onAdd={handleAddToCart}
            onOpen={openProduct}
          />
        </>
      ) : null}

      <StoreFiltersDrawer
        open={filtersOpen}
        onClose={() => setFiltersOpen(false)}
        categories={categories}
        subcategories={visibleSubcategories}
        hasFeaturedProducts={hasFeaturedProducts}
        selectedCategoryId={selectedCategoryId}
        selectedSubcategoryId={selectedSubcategoryId}
        sortBy={sortBy}
        onCategorySelect={setSelectedCategoryId}
        onSubcategorySelect={setSelectedSubcategoryId}
        onSortChange={setSortBy}
        onClearFilters={clearFilters}
      />
    </>
  )
}
