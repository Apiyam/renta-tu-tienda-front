import { assertSupabaseConfigured, supabase } from './supabase'
import type { CartItem, PaymentMethod, PaymentMethodType, ShippingMethod } from './types'
import { formatPrice } from './format'

export interface CheckoutPayload {
  businessId: number
  storeName: string
  customerName: string
  customerWhatsapp: string
  paymentMethod: PaymentMethod
  shippingMethod: ShippingMethod
  shippingAddress?: string
  items: CartItem[]
  subtotal: number
  shippingCost: number
  totalPrice: number
}

function cleanWhatsapp(value: string) {
  return value.replace(/\D/g, '')
}

/** Mensaje solo ASCII para evitar caracteres rotos en wa.me */
export function buildWhatsAppOrderMessage(payload: CheckoutPayload): string {
  const lines: string[] = [
    `*Nuevo pedido - ${payload.storeName}*`,
    '',
    `*Cliente:* ${payload.customerName}`,
    `*WhatsApp:* ${payload.customerWhatsapp}`,
    '',
    '*Productos:*',
    '--------------------',
  ]

  payload.items.forEach((item, index) => {
    const lineTotal = item.product.price * item.quantity
    const priceLabel = item.product.hide_price
      ? 'Precio a consultar'
      : `${formatPrice(item.product.price)} c/u`
    lines.push(
      `${index + 1}. *${item.product.name}*`,
      `   Cant: ${item.quantity} x ${priceLabel}`,
    )
    if (!item.product.hide_price) {
      lines.push(`   Subtotal: ${formatPrice(lineTotal)}`)
    }
    lines.push('')
  })

  lines.push('--------------------')

  const hasPricedItems = !payload.items.every((i) => i.product.hide_price)

  const shippingName = shippingDisplayName(payload.shippingMethod)

  if (hasPricedItems) {
    lines.push(`*Subtotal productos:* ${formatPrice(payload.subtotal)}`)
    if (payload.shippingCost > 0) {
      lines.push(
        `*Envio (${shippingName}):* +${formatPrice(payload.shippingCost)}`,
      )
    } else {
      lines.push(`*Envio:* ${shippingName}`)
    }
    lines.push(`*Total:* ${formatPrice(payload.totalPrice)}`)
  } else {
    lines.push(`*Envio:* ${shippingName}`)
    if (payload.shippingCost > 0) {
      lines.push(`*Costo de envio:* ${formatPrice(payload.shippingCost)}`)
    }
  }

  lines.push(`*Pago:* ${payload.paymentMethod.label}`)

  if (payload.shippingAddress?.trim()) {
    lines.push(`*Direccion de envio:* ${payload.shippingAddress.trim()}`)
  }

  if (
    payload.paymentMethod.method_type === 'mercadopago_link' &&
    payload.paymentMethod.config.mercadopago_url
  ) {
    lines.push(`Link Mercado Pago: ${payload.paymentMethod.config.mercadopago_url}`)
  }

  if (
    payload.paymentMethod.method_type === 'bank_transfer' &&
    payload.paymentMethod.config.bank_details
  ) {
    lines.push(`Datos bancarios: ${payload.paymentMethod.config.bank_details}`)
  }

  lines.push('', '_Pedido generado desde la tiendita_')

  return lines.join('\n')
}

export function openWhatsAppWithMessage(businessWhatsapp: string, message: string) {
  const phone = cleanWhatsapp(businessWhatsapp)
  const url = `https://wa.me/${phone}?text=${encodeURIComponent(message)}`
  window.open(url, '_blank', 'noopener,noreferrer')
}

export async function registerSale(payload: CheckoutPayload): Promise<number | null> {
  assertSupabaseConfigured()

  const { data: sale, error: saleError } = await supabase
    .from('sale')
    .insert({
      business_id: payload.businessId,
      customer_name: payload.customerName.trim(),
      customer_whatsapp: payload.customerWhatsapp.trim(),
      payment_method_type: payload.paymentMethod.method_type,
      payment_method_label: payload.paymentMethod.label,
      shipping_method_name: shippingDisplayName(payload.shippingMethod),
      status: 'pending',
      subtotal: payload.subtotal,
      shipping_cost: payload.shippingCost,
      total: payload.totalPrice,
      notes: payload.shippingAddress?.trim() || null,
    })
    .select('id')
    .single()

  if (saleError || !sale) {
    throw new Error(saleError?.message || 'No se pudo registrar la venta')
  }

  const saleItems = payload.items.map((item) => ({
    sale_id: sale.id,
    service_id: item.product.id,
    product_title: item.product.name,
    quantity: item.quantity,
    unit_price: item.product.price,
    line_total: item.product.price * item.quantity,
  }))

  const { error: itemsError } = await supabase.from('sale_item').insert(saleItems)
  if (itemsError) {
    throw new Error(itemsError.message)
  }

  return Number(sale.id)
}

export function defaultPaymentMethod(methods: PaymentMethod[]): PaymentMethod | undefined {
  return methods.find((m) => m.is_default) ?? methods[0]
}

export function defaultShippingMethod(methods: ShippingMethod[]): ShippingMethod | undefined {
  return methods.find((m) => m.is_default) ?? methods[0]
}

const NATIONAL_SHIPPING_NAMES = new Set([
  'por cotizar',
  'cotizar',
  'envío nacional',
  'envio nacional',
])

export function isNationalShipping(method: ShippingMethod): boolean {
  const normalized = method.name.trim().toLowerCase()
  return method.price === 0 && (
    NATIONAL_SHIPPING_NAMES.has(normalized) || normalized.includes('cotizar')
  )
}

export function shippingDisplayName(method: ShippingMethod): string {
  if (isNationalShipping(method)) return 'Envío nacional'
  return method.name
}

export function shippingLabel(method: ShippingMethod): string {
  if (isNationalShipping(method)) return 'Envío nacional'
  if (method.price > 0) {
    return `${method.name} (+${formatPrice(method.price)})`
  }
  return method.name
}

export function shippingSummaryCost(method: ShippingMethod): string {
  if (method.price > 0) return formatPrice(method.price)
  if (isNationalShipping(method)) return 'Por confirmar'
  return 'Incluido'
}

export type { PaymentMethodType }
