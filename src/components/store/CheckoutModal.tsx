import { createPortal } from 'react-dom'
import { SfDrawer } from '@storefront-ui/react'
import type { PaymentMethod, ShippingMethod } from '../../lib/types'
import { CheckoutForm } from './CheckoutForm'
import { useBottomSheetDragClose } from '../../hooks/useBottomSheetDragClose'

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
  const { drawerRef, scrollRef } = useBottomSheetDragClose(onClose, open)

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
        ref={drawerRef}
        open={open}
        onClose={onClose}
        placement="bottom"
        className="z-[90] store-drawer-panel left-0 right-0 w-full max-h-[90dvh] bg-white rounded-t-2xl shadow-2xl border-t border-neutral-200 flex flex-col pb-[env(safe-area-inset-bottom)] md:hidden will-change-transform"
      >
        <div
          data-drawer-handle
          className="shrink-0 cursor-grab touch-none pt-3 pb-2 active:cursor-grabbing"
          aria-hidden
        >
          <div className="mx-auto h-1 w-10 rounded-full bg-neutral-300" />
        </div>
        <div
          ref={scrollRef}
          className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-5"
        >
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
