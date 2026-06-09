'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { CheckoutForm } from '../components/store/CheckoutForm'
import { useCart } from '../lib/cart'
import { useStoreShell } from '../lib/storeShell'

export function StoreCheckoutPage() {
  const {
    company,
    branding,
    paymentMethods,
    shippingMethods,
    showToast,
  } = useStoreShell()
  const router = useRouter()
  const { items } = useCart()

  const base = company ? `/${company}` : '/'
  const cartPath = `${base}/carrito`

  useEffect(() => {
    if (items.length === 0) {
      router.replace(cartPath)
    }
  }, [items.length, router, cartPath])

  if (items.length === 0) {
    return null
  }

  return (
    <div className="md:h-full md:overflow-y-auto md:bg-white">
      <div className="px-4 py-5 md:px-8 md:py-8 max-w-2xl">
        <CheckoutForm
          storeName={branding?.store_name || company || 'Tienda'}
          businessId={branding?.id || 0}
          businessWhatsapp={branding?.whatsapp ?? null}
          paymentMethods={paymentMethods}
          shippingMethods={shippingMethods}
          onBack={() => router.push(cartPath)}
          onSuccess={() => {
            showToast('Pedido enviado')
            router.push(base)
          }}
        />
      </div>
    </div>
  )
}
