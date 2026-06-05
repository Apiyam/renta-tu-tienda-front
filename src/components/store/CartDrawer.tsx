import { type ChangeEvent, useId } from 'react'
import { createPortal } from 'react-dom'
import { useCounter } from 'react-use'
import { clamp } from '@storefront-ui/shared'
import {
  SfButton,
  SfDrawer,
  SfIconRemove,
  SfIconAdd,
  SfIconDelete,
  SfIconShoppingCartCheckout,
  SfLink,
} from '@storefront-ui/react'
import { useCart } from '../../lib/cart'
import { formatPrice, imageSrc } from '../../lib/format'
import { ProductImage } from './ProductImage'

interface CartDrawerProps {
  open: boolean
  storeLogo?: string | null
  onClose: () => void
  onCheckout: () => void
}

function CartLineItem({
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
    set(Number(clamp(next, min, max)))
    onQuantityChange(Number(clamp(next, min, max)))
  }

  return (
    <div className="flex gap-3 py-3 border-b border-neutral-200">
      <div className="w-16 h-16 rounded-xl overflow-hidden bg-neutral-100 shrink-0">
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

export function CartDrawer({ open, storeLogo, onClose, onCheckout }: CartDrawerProps) {
  const { items, totalPrice, updateQuantity, removeItem, clearCart } = useCart()

  if (!open) return null

  return createPortal(
    <>
      <button
        type="button"
        className="fixed inset-0 z-[60] bg-neutral-950/55 backdrop-blur-[2px]"
        aria-label="Cerrar carrito"
        onClick={onClose}
      />
      <SfDrawer
        open={open}
        onClose={onClose}
        placement="bottom"
        className="z-[70] w-full max-w-lg mx-auto left-0 right-0 max-h-[85dvh] bg-white rounded-t-2xl shadow-2xl border-t border-neutral-200 overflow-y-auto pb-[env(safe-area-inset-bottom)]"
      >
        <div className="p-4 bg-white">
          <div className="w-10 h-1 rounded-full bg-neutral-200 mx-auto mb-4" aria-hidden />
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-lg font-semibold text-neutral-900">Tu pedido</h2>
            {items.length > 0 ? (
              <SfButton variant="tertiary" size="sm" onClick={clearCart}>
                Vaciar
              </SfButton>
            ) : null}
          </div>

          {items.length === 0 ? (
            <div className="py-10 text-center text-neutral-600">
              <SfIconShoppingCartCheckout className="mx-auto mb-3 text-neutral-300" />
              <p className="typography-text-sm">Tu carrito está vacío</p>
            </div>
          ) : (
            <>
              <div className="max-h-[50dvh] overflow-y-auto">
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
                    onRemove={() => removeItem(item.product.id)}
                  />
                ))}
              </div>
              <div className="mt-4 pt-4 border-t border-neutral-200 bg-white">
                <div className="flex justify-between typography-text-base font-semibold mb-4 text-neutral-900">
                  <span>Total</span>
                  <span>{formatPrice(totalPrice)}</span>
                </div>
                <SfButton
                  className="w-full store-btn-primary"
                  slotPrefix={<SfIconShoppingCartCheckout size="sm" />}
                  onClick={onCheckout}
                >
                  Confirmar pedido
                </SfButton>
              </div>
            </>
          )}
        </div>
      </SfDrawer>
    </>,
    document.body,
  )
}
