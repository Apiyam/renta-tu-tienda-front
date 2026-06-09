'use client'

import { createContext, useContext, useMemo, useState, type ReactNode } from 'react'
import type { CartItem, Product } from './types'
import { isProductInStock } from './productStock'

interface CartContextValue {
  items: CartItem[]
  totalItems: number
  totalPrice: number
  addItem: (product: Product, quantity?: number) => void
  removeItem: (productId: number) => void
  updateQuantity: (productId: number, quantity: number) => void
  clearCart: () => void
}

const CartContext = createContext<CartContextValue | null>(null)

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([])

  const value = useMemo<CartContextValue>(() => {
    const totalItems = items.reduce((sum, item) => sum + item.quantity, 0)
    const totalPrice = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0)

    return {
      items,
      totalItems,
      totalPrice,
      addItem(product, quantity = 1) {
        if (!isProductInStock(product)) return
        setItems((current) => {
          const maxStock = product.is_unlimited_stock ? 9999 : product.stock
          const existing = current.find((item) => item.product.id === product.id)
          if (existing) {
            return current.map((item) =>
              item.product.id === product.id
                ? { ...item, quantity: Math.min(item.quantity + quantity, maxStock) }
                : item,
            )
          }
          return [...current, { product, quantity: Math.min(quantity, maxStock) }]
        })
      },
      removeItem(productId) {
        setItems((current) => current.filter((item) => item.product.id !== productId))
      },
      updateQuantity(productId, quantity) {
        setItems((current) =>
          current
            .map((item) => (item.product.id === productId ? { ...item, quantity } : item))
            .filter((item) => item.quantity > 0),
        )
      },
      clearCart() {
        setItems([])
      },
    }
  }, [items])

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart() {
  const context = useContext(CartContext)
  if (!context) throw new Error('useCart debe usarse dentro de CartProvider')
  return context
}
