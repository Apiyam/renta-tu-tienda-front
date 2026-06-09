import { SfButton, SfIconShoppingCart } from '@storefront-ui/react'
import type { Product } from '../../lib/types'
import type { ProductCategorySection } from '../../lib/sortProducts'
import { formatPrice } from '../../lib/format'
import { isProductInStock, isLastUnitAvailable } from '../../lib/productStock'
import { ProductImage } from './ProductImage'

interface ProductGridProps {
  products: Product[]
  groupedSections?: ProductCategorySection[]
  storeLogo?: string | null
  onAdd: (product: Product) => void
  onOpen: (product: Product) => void
}

function ProductCard({
  product,
  storeLogo,
  onAdd,
  onOpen,
}: {
  product: Product
  storeLogo?: string | null
  onAdd: (product: Product) => void
  onOpen: (product: Product) => void
}) {
  const inStock = isProductInStock(product)
  const lastUnit = isLastUnitAvailable(product)

  return (
    <article
      className={`group/card flex h-full flex-col overflow-hidden rounded-2xl border border-neutral-200/90 bg-white shadow-sm transition-all duration-200 ${
        inStock ? 'hover:-translate-y-0.5 hover:border-neutral-300 hover:shadow-md' : 'opacity-90'
      }`}
    >
      <button
        type="button"
        className="flex min-h-0 w-full flex-1 flex-col text-left"
        onClick={() => onOpen(product)}
      >
        <div className="relative aspect-square shrink-0 overflow-hidden bg-neutral-100">
          <ProductImage
            src={product.image_base64}
            logo={storeLogo}
            alt={product.name}
            className="transition-transform duration-300 group-hover/card:scale-[1.03]"
          />
          {product.featured ? (
            <span className="absolute left-2 top-2 rounded-full bg-[var(--store-primary)] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white shadow-sm">
              Top
            </span>
          ) : null}
          {lastUnit ? (
            <span className="absolute right-2 top-2 rounded-full border border-amber-300 bg-amber-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-amber-900 shadow-sm">
              Última unidad
            </span>
          ) : null}
        </div>
        <div className="flex flex-1 flex-col p-3 pb-2 md:p-3.5">
          <p className="line-clamp-2 text-sm font-semibold leading-snug text-neutral-900 md:text-[0.9375rem]">
            {product.name}
          </p>
          <p className="mt-1.5 font-display text-base font-bold store-price md:text-lg">
            {product.hide_price ? 'Precio a consultar' : formatPrice(product.price)}
          </p>
          <p className="mt-2 inline-flex w-fit items-center rounded-md bg-neutral-100 px-2 py-1 text-[11px] font-semibold text-[#1644ad] md:hidden">
            Toca para ver detalles
          </p>
          <p className="mt-2 hidden text-xs font-medium text-neutral-500 transition-colors group-hover/card:text-[var(--store-primary)] md:block">
            Ver detalles →
          </p>
        </div>
      </button>
      <div className="shrink-0 px-3 pb-3 pt-0 md:px-3.5 md:pb-3.5">
        {inStock ? (
          <SfButton
            size="sm"
            className="w-full store-btn-cart md:h-10"
            slotPrefix={<SfIconShoppingCart size="sm" />}
            onClick={() => onAdd(product)}
          >
            Agregar
          </SfButton>
        ) : (
          <p
            className="w-full rounded-lg border border-neutral-200 bg-neutral-100 py-2.5 text-center text-xs font-medium text-neutral-500 md:py-3"
            aria-disabled
          >
            Agotado
          </p>
        )}
      </div>
    </article>
  )
}

function ProductGridItems({
  products,
  storeLogo,
  onAdd,
  onOpen,
}: Omit<ProductGridProps, 'groupedSections'>) {
  return (
    <div className="store-product-grid px-4 pb-6 pt-4 md:px-6 md:pb-8 md:pt-5">
      {products.map((product) => (
        <ProductCard
          key={product.id}
          product={product}
          storeLogo={storeLogo}
          onAdd={onAdd}
          onOpen={onOpen}
        />
      ))}
    </div>
  )
}

export function ProductGrid({
  products,
  groupedSections,
  storeLogo,
  onAdd,
  onOpen,
}: ProductGridProps) {
  if (groupedSections?.length) {
    return (
      <div className="pb-4 md:pb-6">
        {groupedSections.map((section) => (
          <section key={section.title} className="md:mb-2">
            <div className="flex items-center gap-3 px-4 pb-3 pt-5 md:px-6 md:pt-6">
              <h2 className="font-display text-base font-semibold text-neutral-900 md:text-lg">
                {section.title}
              </h2>
              <span className="rounded-full bg-neutral-100 px-2.5 py-0.5 text-xs font-medium text-neutral-500">
                {section.products.length}
              </span>
              <div className="h-px flex-1 bg-neutral-200/80" aria-hidden />
            </div>
            <div className="store-product-grid px-4 pb-2 md:px-6">
              {section.products.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  storeLogo={storeLogo}
                  onAdd={onAdd}
                  onOpen={onOpen}
                />
              ))}
            </div>
          </section>
        ))}
      </div>
    )
  }

  if (products.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center px-4 py-16 text-center md:py-24">
        <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-neutral-100 text-2xl">
          🔍
        </div>
        <p className="text-sm font-medium text-neutral-700">No hay productos en esta categoría</p>
        <p className="mt-1 text-sm text-neutral-500">Prueba otra categoría o ajusta la búsqueda</p>
      </div>
    )
  }

  return (
    <ProductGridItems
      products={products}
      storeLogo={storeLogo}
      onAdd={onAdd}
      onOpen={onOpen}
    />
  )
}

interface FeaturedSliderProps {
  products: Product[]
  storeLogo?: string | null
  onOpen: (product: Product) => void
}

export function FeaturedSlider({ products, storeLogo, onOpen }: FeaturedSliderProps) {
  if (products.length === 0) return null

  return (
    <section className="py-4">
      <h2 className="px-4 typography-text-base font-semibold text-neutral-800 mb-3 md:px-6">Destacados</h2>
      <div className="flex gap-3 overflow-x-auto scrollbar-hide px-4 md:px-6">
        {products.map((product) => (
          <button
            key={product.id}
            type="button"
            className="min-w-[160px] max-w-[160px] bg-white rounded-2xl border border-neutral-200 overflow-hidden shadow-sm text-left md:min-w-[180px] md:max-w-[180px]"
            onClick={() => onOpen(product)}
          >
            <div className="aspect-[4/3] bg-neutral-100 overflow-hidden">
              <ProductImage src={product.image_base64} logo={storeLogo} alt={product.name} />
            </div>
            <div className="p-2.5">
              <p className="typography-text-xs font-medium line-clamp-2">{product.name}</p>
              <p className="typography-text-sm font-bold store-price mt-1">
                {product.hide_price ? 'Consultar' : formatPrice(product.price)}
              </p>
            </div>
          </button>
        ))}
      </div>
    </section>
  )
}
