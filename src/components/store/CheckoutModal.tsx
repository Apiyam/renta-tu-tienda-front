import { createPortal } from 'react-dom'
import { SfDrawer } from '@storefront-ui/react'
import type { PaymentMethod, ShippingMethod } from '../../lib/types'
import { CheckoutForm } from './CheckoutForm'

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
  if (!open) return null

  return createPortal(
    <>
      <button
        type="button"
        className="fixed inset-0 z-[80] bg-neutral-950/60 backdrop-blur-[2px] md:hidden"
        aria-label="Cerrar confirmación"
        onClick={onClose}
      />
      <SfDrawer
        open={open}
        onClose={onClose}
        placement="bottom"
        className="z-[90] store-drawer-panel max-h-[90dvh] bg-white rounded-t-2xl shadow-2xl border-t border-neutral-200 overflow-y-auto pb-[env(safe-area-inset-bottom)] md:hidden"
      >
        <div className="p-5">
          <div className="w-10 h-1 rounded-full bg-neutral-200 mx-auto mb-4" aria-hidden />
          <CheckoutForm
            storeName={storeName}
            businessId={businessId}
            businessWhatsapp={businessWhatsapp}
            paymentMethods={paymentMethods}
            shippingMethods={shippingMethods}
            onSuccess={onSuccess}
          />
        </div>
      </SfDrawer>
    </>,
    document.body,
  )
}
