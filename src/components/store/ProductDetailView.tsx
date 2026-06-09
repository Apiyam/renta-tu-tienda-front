import { type ChangeEvent, useEffect, useId } from 'react'
import { useCounter } from 'react-use'
import { clamp } from '@storefront-ui/shared'
import {
  SfButton,
  SfIconRemove,
  SfIconAdd,
  SfIconShoppingCart,
  SfIconCheckCircle,
  SfIconBlock,
  SfBadge,
} from '@storefront-ui/react'
import type { Product } from '../../lib/types'
import { formatPrice } from '../../lib/format'
import { getProductImages } from '../../lib/productImages'
import { isRichDescription } from '../../lib/descriptionHtml'
import { isProductInStock, isLastUnitAvailable } from '../../lib/productStock'
import { ProductImageGallery } from './ProductImageGallery'

interface ProductDetailViewProps {
  product: Product
  storeLogo?: string | null
  onAdd: (product: Product, quantity: number) => void
}

export function ProductDetailView({ product, storeLogo, onAdd }: ProductDetailViewProps) {
  const inputId = useId()
  const inStock = isProductInStock(product)
  const lastUnit = isLastUnitAvailable(product)
  const min = 1
  const max = inStock ? (product.is_unlimited_stock ? 9999 : Math.max(product.stock, 1)) : 0
  const [value, { inc, dec, set }] = useCounter(min)
  const galleryImages = getProductImages(product)

  useEffect(() => {
    set(min)
  }, [product.id, set])

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const next = parseFloat(event.target.value)
    set(Number(clamp(next, min, max)))
  }

  return (
    <article className="bg-white md:grid md:grid-cols-2 md:items-start md:gap-0">
      <div className="md:sticky md:top-24 md:self-start">
        <ProductImageGallery key={product.id} images={galleryImages} logo={storeLogo} alt={product.name} />
      </div>

      <section className="p-4 md:p-8 md:max-w-xl">
        {product.featured ? <SfBadge content="Destacado" className="mb-2 store-badge !text-white" /> : null}
        <h1 className="font-display text-xl md:text-2xl font-semibold text-neutral-900">{product.name}</h1>
        <p className="font-display text-2xl md:text-3xl font-semibold store-price mt-3">
          {product.hide_price ? 'Precio a consultar' : formatPrice(product.price)}
        </p>

        {inStock ? (
          <section className="flex items-center gap-3 mt-4">
            <section className="flex border border-neutral-200 rounded-full bg-neutral-50">
              <SfButton
                variant="tertiary"
                square
                className="rounded-r-none"
                disabled={value <= min}
                onClick={() => dec()}
              >
                <SfIconRemove />
              </SfButton>
              <input
                id={inputId}
                type="number"
                className="w-10 text-center bg-transparent font-medium [&::-webkit-inner-spin-button]:appearance-none"
                min={min}
                max={max}
                value={value}
                onChange={handleChange}
              />
              <SfButton
                variant="tertiary"
                square
                className="rounded-l-none"
                disabled={value >= max}
                onClick={() => inc()}
              >
                <SfIconAdd />
              </SfButton>
            </section>
            <SfButton
              className="flex-1 store-btn-cart"
              slotPrefix={<SfIconShoppingCart size="sm" />}
              onClick={() => onAdd(product, value)}
            >
              Agregar al carrito
            </SfButton>
          </section>
        ) : (
          <p className="mt-4 w-full text-center typography-text-sm font-medium text-neutral-600 py-3 rounded-lg bg-neutral-100 border border-neutral-200">
            Sin existencias
          </p>
        )}

        <section
          className={`flex items-center gap-3 mt-3 rounded-xl border px-3 py-2.5 ${
            lastUnit
              ? 'border-amber-200 bg-amber-50 text-amber-950'
              : product.is_unlimited_stock || inStock
                ? 'border-emerald-200/90 bg-emerald-50/90 text-emerald-950'
                : 'border-neutral-200 bg-neutral-50 text-neutral-600'
          }`}
        >
          <span
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full shadow-sm ${
              lastUnit
                ? 'bg-amber-500 text-white'
                : product.is_unlimited_stock || inStock
                  ? 'bg-emerald-500 text-white'
                  : 'bg-neutral-400 text-white'
            }`}
            aria-hidden
          >
            {product.is_unlimited_stock || inStock ? (
              <SfIconCheckCircle size="base" />
            ) : (
              <SfIconBlock size="base" />
            )}
          </span>
          <p className="text-sm leading-snug">
            {lastUnit ? (
              <span className="font-bold text-amber-900">¡Última unidad disponible!</span>
            ) : product.is_unlimited_stock ? (
              <>
                <span className="font-bold">Disponible</span>
                <span className="text-emerald-800/80"> — stock ilimitado</span>
              </>
            ) : inStock ? (
              <>
                <span className="font-bold">{product.stock} unidades</span>
                <span className="text-emerald-800/80"> disponibles</span>
              </>
            ) : (
              <span className="font-bold">Sin existencias</span>
            )}
          </p>
        </section>

        {product.description ? (
          isRichDescription(product.description) ? (
            <div
              className="typography-text-sm text-neutral-700 mt-4 pt-4 border-t border-neutral-100 leading-relaxed [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&_p]:my-1"
              dangerouslySetInnerHTML={{ __html: product.description }}
            />
          ) : (
            <p className="typography-text-sm text-neutral-700 mt-4 pt-4 border-t border-neutral-100 leading-relaxed whitespace-pre-wrap">
              {product.description}
            </p>
          )
        ) : null}
      </section>
    </article>
  )
}
