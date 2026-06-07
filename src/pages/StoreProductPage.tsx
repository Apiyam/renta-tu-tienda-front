import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { SfButton, SfIconArrowBack } from '@storefront-ui/react'
import { StoreLoaderBar } from '../components/store/StoreLoader'
import { ProductDetailView } from '../components/store/ProductDetailView'
import { ErrorAlert, LoadingState } from '../components/ui/StatusBlocks'
import { fetchProducts } from '../lib/api'
import { useCart } from '../lib/cart'
import type { Product } from '../lib/types'
import { useStoreShell } from '../lib/storeShell'
import { StoreSeoHead } from '../components/store/StoreSeoHead'
import { buildStoreProductSeo } from '../lib/seo'
import { usePostHog } from '@posthog/react'

export function StoreProductPage() {
  const { productId } = useParams<{ productId: string }>()
  const { company, branding, showToast } = useStoreShell()
  const navigate = useNavigate()
  const { addItem } = useCart()
  const posthog = usePostHog()
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [product, setProduct] = useState<Product | null>(null)

  const catalogPath = company ? `/${company}` : '/'

  const goBack = () => {
    if (window.history.length > 1) {
      navigate(-1)
    } else {
      navigate(catalogPath)
    }
  }

  const loadData = useCallback(async () => {
    if (!company || !productId) {
      setError('Producto no encontrado')
      setLoading(false)
      return
    }

    const id = Number(productId)
    if (!Number.isFinite(id)) {
      setError('Producto no válido')
      setLoading(false)
      return
    }

    setLoading(true)
    setError(null)

    try {
      const products = await fetchProducts(company)
      const found = products.find((p) => p.id === id)

      if (!found) {
        setError('Este producto ya no está disponible')
        setProduct(null)
      } else {
        setProduct(found)
        posthog?.capture('product_viewed', {
          product_id: found.id,
          product_name: found.name,
          product_price: found.price,
          store: company,
        })
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al cargar el producto')
    } finally {
      setLoading(false)
    }
  }, [company, productId])

  useEffect(() => {
    loadData()
  }, [loadData])

  const seoConfig = useMemo(
    () =>
      company && branding && product
        ? buildStoreProductSeo(company, branding, product)
        : null,
    [company, branding, product],
  )

  const backBar = (
    <div className="bg-white border-b border-neutral-200 px-2 py-2">
      <SfButton variant="tertiary" slotPrefix={<SfIconArrowBack />} onClick={goBack}>
        Volver al catálogo
      </SfButton>
    </div>
  )

  if (loading) {
    return (
      <>
        {backBar}
        <StoreLoaderBar />
        <LoadingState label="Cargando producto..." />
      </>
    )
  }

  return (
    <div className="md:h-full md:overflow-y-auto">
      <StoreSeoHead config={seoConfig} />
      {backBar}

      {error ? (
        <div className="p-4">
          <ErrorAlert message={error} onRetry={loadData} />
          <SfButton className="mt-4 w-full" variant="secondary" onClick={() => navigate(catalogPath)}>
            Ir al catálogo
          </SfButton>
        </div>
      ) : null}

      {product ? (
        <ProductDetailView
          product={product}
          storeLogo={branding?.logo}
          onAdd={(p, qty) => {
            addItem(p, qty)
            showToast('Producto añadido al carrito')
            posthog?.capture('product_added_to_cart', {
              product_id: p.id,
              product_name: p.name,
              product_price: p.price,
              quantity: qty,
              store: company,
            })
          }}
        />
      ) : null}
    </div>
  )
}
