'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { SfButton, SfIconArrowBack } from '@storefront-ui/react'
import { CartPanel } from '../components/store/CartPanel'
import { useCart } from '../lib/cart'
import { useStoreShell } from '../lib/storeShell'
import { usePostHog } from '@posthog/react'

export function StoreCartPage() {
  const { company, branding } = useStoreShell()
  const router = useRouter()
  const { items } = useCart()
  const posthog = usePostHog()

  const base = company ? `/${company}` : '/'
  const checkoutPath = `${base}/carrito/confirmar`

  return (
    <div className="md:h-full md:overflow-y-auto md:bg-white">
      <div className="px-4 py-5 md:px-8 md:py-8 max-w-3xl">
        <SfButton
          variant="tertiary"
          className="mb-4 -ml-2 md:hidden"
          slotPrefix={<SfIconArrowBack />}
          onClick={() => router.push(base)}
        >
          Seguir comprando
        </SfButton>

        <Link
          href={base}
          className="hidden md:inline-flex items-center gap-1 text-sm font-medium text-neutral-600 hover:text-neutral-900 mb-6 no-underline"
        >
          ← Seguir comprando
        </Link>

        <CartPanel
          storeLogo={branding?.logo}
          onCheckout={() => {
            if (items.length > 0) {
              posthog?.capture('checkout_started', {
                item_count: items.length,
                store: company,
              })
              router.push(checkoutPath)
            }
          }}
        />
      </div>
    </div>
  )
}
