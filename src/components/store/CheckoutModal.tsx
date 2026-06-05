import { useEffect, useMemo, useState } from 'react'
import { createPortal } from 'react-dom'
import {
  SfButton,
  SfDrawer,
  SfIconShoppingCartCheckout,
} from '@storefront-ui/react'
import { useCart } from '../../lib/cart'
import { formatPrice } from '../../lib/format'
import type { PaymentMethod, ShippingMethod } from '../../lib/types'
import {
  buildWhatsAppOrderMessage,
  defaultPaymentMethod,
  defaultShippingMethod,
  openWhatsAppWithMessage,
  registerSale,
  shippingLabel,
} from '../../lib/checkout'

interface CheckoutModalProps {
  open: boolean
  onClose: () => void
  storeName: string
  businessId: number
  businessWhatsapp: string | null
  paymentMethods: PaymentMethod[]
  shippingMethods: ShippingMethod[]
  onSuccess: () => void
}

export function CheckoutModal({
  open,
  onClose,
  storeName,
  businessId,
  businessWhatsapp,
  paymentMethods,
  shippingMethods,
  onSuccess,
}: CheckoutModalProps) {
  const { items, totalPrice, clearCart } = useCart()
  const [customerName, setCustomerName] = useState('')
  const [customerWhatsapp, setCustomerWhatsapp] = useState('')
  const [paymentId, setPaymentId] = useState<number | null>(null)
  const [shippingId, setShippingId] = useState<number | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!open) return
    const pm = defaultPaymentMethod(paymentMethods)
    const sm = defaultShippingMethod(shippingMethods)
    setPaymentId(pm?.id ?? null)
    setShippingId(sm?.id ?? null)
    setError(null)
  }, [open, paymentMethods, shippingMethods])

  const selectedPayment = paymentMethods.find((m) => m.id === paymentId)
  const selectedShipping = shippingMethods.find((m) => m.id === shippingId)

  const subtotal = totalPrice
  const shippingCost = selectedShipping?.price ?? 0
  const grandTotal = useMemo(() => subtotal + shippingCost, [subtotal, shippingCost])

  const canSubmit =
    customerName.trim().length >= 2 &&
    customerWhatsapp.replace(/\D/g, '').length >= 8 &&
    Boolean(selectedPayment) &&
    Boolean(selectedShipping) &&
    items.length > 0

  if (!open) return null

  async function handleConfirm() {
    if (!selectedPayment || !selectedShipping || !businessWhatsapp) {
      setError('Configura el WhatsApp de tu negocio en el panel de administración.')
      return
    }

    setSubmitting(true)
    setError(null)

    try {
      const payload = {
        businessId,
        storeName,
        customerName: customerName.trim(),
        customerWhatsapp: customerWhatsapp.trim(),
        paymentMethod: selectedPayment,
        shippingMethod: selectedShipping,
        items,
        subtotal,
        shippingCost,
        totalPrice: grandTotal,
      }

      await registerSale(payload)
      const message = buildWhatsAppOrderMessage(payload)
      openWhatsAppWithMessage(businessWhatsapp, message)
      clearCart()
      onSuccess()
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo confirmar el pedido')
    } finally {
      setSubmitting(false)
    }
  }

  return createPortal(
    <>
      <button
        type="button"
        className="fixed inset-0 z-[80] bg-neutral-950/60 backdrop-blur-[2px]"
        aria-label="Cerrar confirmación"
        onClick={onClose}
      />
      <SfDrawer
        open={open}
        onClose={onClose}
        placement="bottom"
        className="z-[90] w-full max-w-lg mx-auto left-0 right-0 max-h-[90dvh] bg-white rounded-t-2xl shadow-2xl border-t border-neutral-200 overflow-y-auto pb-[env(safe-area-inset-bottom)]"
      >
        <div className="p-5">
          <div className="w-10 h-1 rounded-full bg-neutral-200 mx-auto mb-4" aria-hidden />
          <h2 className="font-display text-xl font-semibold text-neutral-900 mb-1">
            Confirmar pedido
          </h2>
          <p className="text-sm text-neutral-600 mb-4">
            Solo necesitamos tu nombre y WhatsApp para enviar el pedido al negocio.
          </p>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-neutral-800 mb-1" htmlFor="checkout-name">
                Tu nombre
              </label>
              <input
                id="checkout-name"
                className="w-full rounded-xl border border-neutral-200 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--store-primary)]"
                placeholder="Ej: María López"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-neutral-800 mb-1" htmlFor="checkout-whatsapp">
                Tu WhatsApp
              </label>
              <input
                id="checkout-whatsapp"
                type="tel"
                className="w-full rounded-xl border border-neutral-200 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--store-primary)]"
                placeholder="Ej: 5512345678"
                value={customerWhatsapp}
                onChange={(e) => setCustomerWhatsapp(e.target.value)}
              />
            </div>

            {paymentMethods.length > 0 ? (
              <div>
                <p className="text-sm font-medium text-neutral-800 mb-2">Método de pago</p>
                <div className="space-y-2">
                  {paymentMethods.map((method) => (
                    <label
                      key={method.id}
                      className={`flex items-center gap-3 rounded-xl border px-3 py-2.5 cursor-pointer ${
                        paymentId === method.id
                          ? 'border-[var(--store-primary)] bg-[var(--store-primary-soft)]'
                          : 'border-neutral-200'
                      }`}
                    >
                      <input
                        type="radio"
                        name="payment"
                        checked={paymentId === method.id}
                        onChange={() => setPaymentId(method.id)}
                      />
                      <span className="text-sm text-neutral-800">{method.label}</span>
                    </label>
                  ))}
                </div>
              </div>
            ) : null}

            {selectedPayment?.method_type === 'bank_transfer' &&
            selectedPayment.config.bank_details ? (
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-3">
                <p className="text-sm font-semibold text-amber-900 mb-1">
                  Datos para transferencia
                </p>
                <p className="text-sm text-amber-950 whitespace-pre-wrap">
                  {selectedPayment.config.bank_details}
                </p>
                <p className="text-xs text-amber-800 mt-2">
                  Realiza tu transferencia con estos datos y confirma el pedido.
                </p>
              </div>
            ) : null}

            {selectedPayment?.method_type === 'mercadopago_link' &&
            selectedPayment.config.mercadopago_url ? (
              <div className="rounded-xl border border-sky-200 bg-sky-50 p-3">
                <p className="text-sm font-semibold text-sky-900 mb-1">Link de pago</p>
                <a
                  href={selectedPayment.config.mercadopago_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-sky-700 underline break-all"
                >
                  {selectedPayment.config.mercadopago_url}
                </a>
              </div>
            ) : null}

            {shippingMethods.length > 0 ? (
              <div>
                <p className="text-sm font-medium text-neutral-800 mb-2">Método de envío</p>
                <div className="space-y-2">
                  {shippingMethods.map((method) => (
                    <label
                      key={method.id}
                      className={`flex items-center gap-3 rounded-xl border px-3 py-2.5 cursor-pointer ${
                        shippingId === method.id
                          ? 'border-[var(--store-primary)] bg-[var(--store-primary-soft)]'
                          : 'border-neutral-200'
                      }`}
                    >
                      <input
                        type="radio"
                        name="shipping"
                        checked={shippingId === method.id}
                        onChange={() => setShippingId(method.id)}
                      />
                      <span className="text-sm text-neutral-800">{shippingLabel(method)}</span>
                    </label>
                  ))}
                </div>
              </div>
            ) : null}

            <div className="rounded-xl bg-neutral-50 border border-neutral-200 p-3">
              <p className="text-xs uppercase tracking-wide text-neutral-500 mb-2">Resumen</p>
              {items.map((item) => (
                <div
                  key={item.product.id}
                  className="flex flex-row items-center gap-2 text-sm py-1 min-w-0"
                >
                  <span className="text-neutral-700 min-w-0 flex-1 truncate">
                    {item.quantity}x {item.product.name}
                  </span>
                  <span className="font-medium text-neutral-900 shrink-0 whitespace-nowrap tabular-nums">
                    {item.product.hide_price ? 'Consultar' : formatPrice(item.product.price * item.quantity)}
                  </span>
                </div>
              ))}
              <div className="flex flex-row items-center gap-2 text-sm py-1 text-neutral-700 min-w-0">
                <span className="min-w-0 flex-1 truncate">Subtotal</span>
                <span className="shrink-0 whitespace-nowrap tabular-nums">{formatPrice(subtotal)}</span>
              </div>
              {selectedShipping ? (
                <div className="flex flex-row items-center gap-2 text-sm py-1 text-neutral-700 min-w-0">
                  <span className="min-w-0 flex-1 truncate">Envío: {selectedShipping.name}</span>
                  <span className="shrink-0 whitespace-nowrap tabular-nums">
                    {shippingCost > 0 ? formatPrice(shippingCost) : 'Por cotizar'}
                  </span>
                </div>
              ) : null}
              <div className="flex flex-row items-center gap-2 font-semibold text-neutral-900 pt-2 mt-2 border-t border-neutral-200 min-w-0">
                <span className="min-w-0 flex-1">Total</span>
                <span className="shrink-0 whitespace-nowrap tabular-nums">{formatPrice(grandTotal)}</span>
              </div>
            </div>

            {error ? (
              <p className="text-sm text-red-600 bg-red-50 border border-red-100 rounded-xl px-3 py-2">
                {error}
              </p>
            ) : null}

            <SfButton
              className="w-full store-btn-primary"
              disabled={!canSubmit || submitting}
              slotPrefix={<SfIconShoppingCartCheckout size="sm" />}
              onClick={handleConfirm}
            >
              {submitting ? 'Confirmando...' : 'Confirmar y enviar por WhatsApp'}
            </SfButton>
          </div>
        </div>
      </SfDrawer>
    </>,
    document.body,
  )
}
