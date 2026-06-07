import { createPortal } from 'react-dom'
import { SfDrawer } from '@storefront-ui/react'
import { CartPanel } from './CartPanel'
import { useBottomSheetDragClose } from '../../hooks/useBottomSheetDragClose'

interface CartDrawerProps {
  open: boolean
  storeLogo?: string | null
  onClose: () => void
  onCheckout: () => void
}

export function CartDrawer({ open, storeLogo, onClose, onCheckout }: CartDrawerProps) {
  const { drawerRef, scrollRef } = useBottomSheetDragClose(onClose, open)

  if (!open) return null

  return createPortal(
    <>
      <button
        type="button"
        className="fixed inset-0 z-[60] bg-neutral-950/55 backdrop-blur-[2px] md:hidden"
        aria-label="Cerrar carrito"
        onClick={onClose}
      />
      <SfDrawer
        ref={drawerRef}
        open={open}
        onClose={onClose}
        placement="bottom"
        className="z-[70] store-drawer-panel left-0 right-0 w-full max-h-[85dvh] bg-white rounded-t-2xl shadow-2xl border-t border-neutral-200 flex flex-col pb-[env(safe-area-inset-bottom)] md:hidden will-change-transform"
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
          className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pb-4"
        >
          <CartPanel storeLogo={storeLogo} onCheckout={onCheckout} />
        </div>
      </SfDrawer>
    </>,
    document.body,
  )
}
