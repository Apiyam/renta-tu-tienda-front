'use client'

import { useCallback, useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { SfButton, SfIconArrowBack } from '@storefront-ui/react'
import { StoreLoaderBar } from '../components/store/StoreLoader'
import { ProductDetailView } from '../components/store/ProductDetailView'
import { ErrorAlert, LoadingState } from '../components/ui/StatusBlocks'
import { fetchProducts } from '../lib/api'
import { useCart } from '../lib/cart'
import type { Product } from '../lib/types'
import { useStoreShell } from '../lib/storeShell'
import { usePostHog } from '@posthog/react'

export function StoreProductPage() {
  const params = useParams<{ productId: string }>()
  const productId = params.productId
  const { company, branding, showToast, setShareEnrichment, clearShareEnrichment } = useStoreShell()
  const router = useRouter()
  const { addItem } = useCart()
  const posthog = usePostHog()
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [product, setProduct] = useState<Product | null>(null)

  const catalogPath = company ? `/${company}` : '/'

  const goBack = () => {
    if (typeof window !== 'undefined' && window.history.length > 1) {
      router.back()
    } else {
      router.push(catalogPath)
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
  }, [company, productId, posthog])

  useEffect(() => {
    loadData()
  }, [loadData])

  useEffect(() => {
    if (product?.name) {
      setShareEnrichment({ productName: product.name })
    }
    return () => {
      clearShareEnrichment()
    }
  }, [product?.name, setShareEnrichment, clearShareEnrichment])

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
      {backBar}

      {error ? (
        <div className="p-4">
          <ErrorAlert message={error} onRetry={loadData} />
          <SfButton className="mt-4 w-full" variant="secondary" onClick={() => router.push(catalogPath)}>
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
