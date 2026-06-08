export interface Category {
  id: number
  name: string
  emoji: string | null
  image_base64: string | null
  sort_order: number | null
  active: boolean
  created_at: string
}

export interface Subcategory {
  id: number
  category_id: number
  name: string
  image_base64: string | null
  sort_order: number | null
  active: boolean
  created_at: string
}

export interface Product {
  id: number
  brand_id: number
  subcategory_id: number
  name: string
  description: string | null
  price: number
  image_base64: string | null
  images: string[]
  stock: number
  is_unlimited_stock: boolean
  featured: boolean
  active: boolean
  created_at: string
  hide_price?: boolean
}

export type PaymentMethodType =
  | 'mercadopago_link'
  | 'bank_transfer'
  | 'cash_on_delivery'
  | 'whatsapp_quote'

export interface PaymentMethod {
  id: number
  method_type: PaymentMethodType
  label: string
  is_enabled: boolean
  is_default: boolean
  config: {
    mercadopago_url?: string
    bank_details?: string
  }
}

export interface ShippingMethod {
  id: number
  name: string
  price: number
  is_default: boolean
  is_active: boolean
}

export interface CartItem {
  product: Product
  quantity: number
}
