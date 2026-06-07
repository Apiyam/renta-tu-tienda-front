import { type ChangeEvent, useId } from 'react'
import { useCounter } from 'react-use'
import { clamp } from '@storefront-ui/shared'
import {
  SfButton,
  SfIconRemove,
  SfIconAdd,
  SfIconDelete,
  SfIconShoppingCartCheckout,
  SfLink,
} from '@storefront-ui/react'
import { useCart } from '../../lib/cart'
import { formatPrice, imageSrc } from '../../lib/format'
import { ProductImage } from './ProductImage'
import { usePostHog } from '@posthog/react'

export function CartLineItem({
  name,
  price,
  image,
  storeLogo,
  quantity,
  stock,
  onQuantityChange,
  onRemove,
}: {
  name: string
  price: number
  image: string | null
  storeLogo?: string | null
  quantity: number
  stock: number
  onQuantityChange: (qty: number) => void
  onRemove: () => void
}) {
  const inputId = useId()
  const min = 1
  const max = Math.max(stock, 1)
  const [, { inc, dec, set }] = useCounter(quantity)

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const next = parseFloat(event.target.value)
    const clamped = Number(clamp(next, min, max))
    set(clamped)
    onQuantityChange(clamped)
  }

  return (
    <div className="flex gap-3 py-3 border-b border-neutral-200 last:border-b-0">
      <div className="w-16 h-16 md:w-20 md:h-20 rounded-xl overflow-hidden bg-neutral-100 shrink-0">
        {image ? (
          <img src={image} alt={name} className="w-full h-full object-cover" />
        ) : (
          <ProductImage
            src={null}
            logo={storeLogo}
            alt={name}
            containerClassName="w-full h-full"
            logoClassName="w-[70%] h-[70%] object-contain opacity-45"
          />
        )}
      </div>
      <div className="flex-1 min-w-0">
        <SfLink as="span" variant="secondary" className="no-underline typography-text-sm line-clamp-2">
          {name}
        </SfLink>
        <p className="font-bold typography-text-sm mt-1 text-neutral-800">{formatPrice(price)}</p>
        <div className="flex items-center justify-between mt-2">
          <div className="flex border border-neutral-200 rounded-full bg-white">
            <SfButton
              variant="tertiary"
              square
              className="rounded-r-none"
              onClick={() => {
                dec()
                onQuantityChange(Math.max(quantity - 1, 1))
              }}
            >
              <SfIconRemove />
            </SfButton>
            <input
              id={inputId}
              type="number"
              className="w-8 text-center bg-transparent typography-text-sm [&::-webkit-inner-spin-button]:appearance-none"
              min={min}
              max={max}
              value={quantity}
              onChange={handleChange}
            />
            <SfButton
              variant="tertiary"
              square
              className="rounded-l-none"
              onClick={() => {
                inc()
                onQuantityChange(Math.min(quantity + 1, max))
              }}
            >
              <SfIconAdd />
            </SfButton>
          </div>
          <button type="button" className="text-neutral-500" aria-label="Eliminar" onClick={onRemove}>
            <SfIconDelete />
          </button>
        </div>
      </div>
    </div>
  )
}

interface CartPanelProps {
  storeLogo?: string | null
  onCheckout: () => void
}

export function CartPanel({ storeLogo, onCheckout }: CartPanelProps) {
  const { items, totalPrice, updateQuantity, removeItem, clearCart } = useCart()
  const posthog = usePostHog()

  return (
    <>
      <div className="flex items-center justify-between mb-4 md:mb-6">
        <h2 className="font-display text-lg md:text-2xl font-semibold text-neutral-900">Tu pedido</h2>
        {items.length > 0 ? (
          <SfButton
            variant="tertiary"
            size="sm"
            onClick={() => {
              posthog?.capture('cart_cleared', { item_count: items.length })
              clearCart()
            }}
          >
            Vaciar
          </SfButton>
        ) : null}
      </div>

      {items.length === 0 ? (
        <div className="py-12 md:py-16 text-center text-neutral-600">
          <SfIconShoppingCartCheckout className="mx-auto mb-3 text-neutral-300" />
          <p className="typography-text-sm">Tu carrito está vacío</p>
        </div>
      ) : (
        <>
          <div className="md:rounded-2xl md:border md:border-neutral-200 md:bg-white md:p-4">
            {items.map((item) => (
              <CartLineItem
                key={item.product.id}
                name={item.product.name}
                price={item.product.price}
                image={imageSrc(item.product.image_base64)}
                storeLogo={storeLogo}
                quantity={item.quantity}
                stock={item.product.stock}
                onQuantityChange={(qty) => updateQuantity(item.product.id, qty)}
                onRemove={() => {
                  posthog?.capture('cart_item_removed', {
                    product_id: item.product.id,
                    product_name: item.product.name,
                  })
                  removeItem(item.product.id)
                }}
              />
            ))}
          </div>

          <div className="mt-6 pt-4 border-t border-neutral-200 md:mt-8 md:max-w-sm md:ml-auto">
            <div className="flex justify-between typography-text-base md:text-lg font-semibold mb-4 text-neutral-900">
              <span>Total</span>
              <span>{formatPrice(totalPrice)}</span>
            </div>
            <SfButton
              className="w-full store-btn-primary md:h-12"
              slotPrefix={<SfIconShoppingCartCheckout size="sm" />}
              onClick={onCheckout}
            >
              Confirmar pedido
            </SfButton>
          </div>
        </>
      )}
    </>
  )
}
