import type { Product } from './types'

export function isProductInStock(product: Pick<Product, 'stock' | 'is_unlimited_stock'>): boolean {
  return product.is_unlimited_stock || product.stock > 0
}

export function isLastUnitAvailable(product: Pick<Product, 'stock' | 'is_unlimited_stock'>): boolean {
  return !product.is_unlimited_stock && product.stock === 1
}
