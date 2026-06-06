import { SfButton, SfIconShoppingCart } from '@storefront-ui/react'
import type { Product } from '../../lib/types'
import type { ProductCategorySection } from '../../lib/sortProducts'
import { formatPrice } from '../../lib/format'
import { isProductInStock } from '../../lib/productStock'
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

  return (
    <article
      className={`flex flex-col h-full bg-white rounded-2xl border border-neutral-200 overflow-hidden shadow-sm transition-shadow ${
        inStock ? 'hover:shadow-md' : 'opacity-90'
      }`}
    >
      <button
        type="button"
        className="flex flex-col flex-1 min-h-0 w-full text-left"
        onClick={() => onOpen(product)}
      >
        <div className="relative aspect-square bg-neutral-100 overflow-hidden shrink-0">
          <ProductImage src={product.image_base64} logo={storeLogo} alt={product.name} />
        </div>
        <div className="flex flex-1 flex-col p-3 pb-2">
          <p className="line-clamp-2 typography-text-sm font-bold text-neutral-900">{product.name}</p>
          <p className="font-bold typography-text-base store-price mt-1">
            {product.hide_price ? 'Precio a consultar' : formatPrice(product.price)}
          </p>
          <p
            className="typography-text-xs mt-1 text-[#1644ad]"
            style={{
              color: '#1644ad',
              fontWeight: 'bold',
              background: '#f1f1f1',
              padding: '3px 10px',
              borderRadius: '5px',
            }}
          >
            Toca para ver detalles
          </p>
        </div>
      </button>
      <div className="shrink-0 px-3 pb-3 pt-0">
        {inStock ? (
          <SfButton
            size="sm"
            className="w-full store-btn-cart"
            slotPrefix={<SfIconShoppingCart size="sm" />}
            onClick={() => onAdd(product)}
          >
            Agregar
          </SfButton>
        ) : (
          <p
            className="w-full text-center typography-text-xs font-medium text-neutral-500 py-2.5 rounded-lg bg-neutral-100 border border-neutral-200"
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
    <div className="grid grid-cols-2 gap-3 px-4 pb-4 pt-4">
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
      <div className="pb-4">
        {groupedSections.map((section) => (
          <section key={section.title}>
            <h2 className="px-4 pt-4 pb-2 typography-text-base font-semibold text-neutral-800">
              {section.title}
            </h2>
            <div className="grid grid-cols-2 gap-3 px-4 pb-2">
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
      <div className="px-4 py-12 text-center text-neutral-500 typography-text-sm">
        No hay productos en esta categoría.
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
      <h2 className="px-4 typography-text-base font-semibold text-neutral-800 mb-3">Destacados</h2>
      <div className="flex gap-3 overflow-x-auto scrollbar-hide px-4">
        {products.map((product) => (
          <button
            key={product.id}
            type="button"
            className="min-w-[160px] max-w-[160px] bg-white rounded-2xl border border-neutral-200 overflow-hidden shadow-sm text-left"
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
