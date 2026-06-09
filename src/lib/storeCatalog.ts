import { assertSupabaseConfigured, supabase } from './supabase'
import { DEFAULT_THEME, parseBusinessConfig, type StoreThemeConfig } from './theme'
import type { Category, Product, Subcategory } from './types'
import { getProductImages } from './productImages'
import { sortByCatalogPriority } from './catalogOrder'
import type { BusinessHour, StoreContactInfo, StoreLocation, StoreSocialLinks } from './contactTypes'
import {
  parseCatalogSettingsFromConfig,
  type StoreCatalogSettings,
} from './catalogSettings'

export interface StoreBranding {
  id: number
  store_name: string
  tagline: string | null
  description: string | null
  logo: string | null
  theme: StoreThemeConfig
  whatsapp: string | null
  catalogSettings: StoreCatalogSettings | null
}

interface BusinessRow {
  id: number
  name: string
  slogan: string | null
  description: string | null
  logo: string | null
  slug: string | null
  config: unknown
  whatsapp: string | null
  contact: string | null
  email: string | null
}

let cachedSlug: string | null = null
let cachedBusiness: BusinessRow | null = null

async function getBusinessBySlug(slug: string): Promise<BusinessRow> {
  if (cachedSlug === slug && cachedBusiness) return cachedBusiness

  assertSupabaseConfigured()
  const { data, error } = await supabase
    .from('business')
    .select('id, name, slogan, description, logo, slug, config, whatsapp, contact, email')
    .eq('slug', slug)
    .single()

  if (error || !data) {
    throw new Error('Tienda no encontrada')
  }

  cachedSlug = slug
  cachedBusiness = data as BusinessRow
  return cachedBusiness
}

export async function fetchStoreBranding(slug: string): Promise<StoreBranding> {
  const business = await getBusinessBySlug(slug)
  const contact = await fetchStoreContact(slug)
  return {
    id: contact.id,
    store_name: contact.store_name,
    tagline: contact.tagline,
    description: contact.description,
    logo: contact.logo,
    theme: contact.theme,
    whatsapp: contact.whatsapp,
    catalogSettings: parseCatalogSettingsFromConfig(business.config),
  }
}

function mapSocial(row: Record<string, unknown> | null): StoreSocialLinks {
  if (!row) {
    return { ig: '', fb: '', tt: '', lk: '', yt: '', other: '' }
  }
  return {
    ig: String(row.ig || ''),
    fb: String(row.fb || ''),
    tt: String(row.tt || ''),
    lk: String(row.lk || ''),
    yt: String(row.yt || ''),
    other: String(row.other || ''),
  }
}

function mapHours(raw: unknown): BusinessHour[] {
  if (!Array.isArray(raw)) return []
  return raw.map((h) => {
    const item = h as Record<string, unknown>
    return {
      day: String(item.day || ''),
      start: String(item.start || ''),
      end: String(item.end || ''),
      isOpen: Boolean(item.isOpen ?? item.is_open ?? false),
    }
  })
}

export async function fetchStoreContact(slug: string): Promise<StoreContactInfo> {
  const business = await getBusinessBySlug(slug)

  const [{ data: socialRow }, { data: hoursRow }, { data: locations }, { data: slides }] =
    await Promise.all([
      supabase.from('social').select('*').eq('business_id', business.id).maybeSingle(),
      supabase.from('business_hour').select('*').eq('business_id', business.id).maybeSingle(),
      supabase.from('location').select('*').eq('business_id', business.id),
      supabase.from('slide').select('image_url, order').eq('business_id', business.id).order('order', {
        ascending: true,
      }),
    ])

  const gallery_images = (slides || [])
    .map((row: { image_url?: string }) => String(row.image_url || '').trim())
    .filter((url) => url.length > 0)

  const hours = mapHours(hoursRow?.hours)
  const locs: StoreLocation[] = (locations || []).map((row: Record<string, unknown>) => ({
    id: Number(row.id),
    name: String(row.name || ''),
    street: String(row.street || ''),
    phone: String(row.phone || ''),
    email: String(row.email || ''),
    website: String(row.website || ''),
  }))

  return {
    id: business.id,
    store_name: business.name || slug,
    tagline: business.slogan,
    description: business.description,
    logo: business.logo,
    theme: parseBusinessConfig(business.config),
    whatsapp: business.whatsapp,
    contact_name: business.contact,
    email: business.email,
    gallery_images,
    hours,
    locations: locs,
    socials: mapSocial(socialRow as Record<string, unknown> | null),
  }
}

export async function fetchCategoriesBySlug(slug: string): Promise<Category[]> {
  const business = await getBusinessBySlug(slug)
  const { data, error } = await supabase
    .from('category')
    .select('*')
    .eq('business_id', business.id)
    .eq('is_active', true)
    .order('sort_order', { ascending: true })

  if (error) throw new Error(error.message)

  return sortByCatalogPriority(
    (data || []).map((row: Record<string, unknown>) => ({
      id: Number(row.id),
      name: String(row.name),
      emoji: null,
      image_base64: null,
      sort_order: row.sort_order == null ? null : Number(row.sort_order),
      active: Boolean(row.is_active ?? true),
      created_at: String(row.created_at ?? new Date().toISOString()),
    })),
  )
}

export async function fetchSubcategoriesBySlug(
  slug: string,
  categoryId?: number,
): Promise<Subcategory[]> {
  const business = await getBusinessBySlug(slug)
  let q = supabase
    .from('subcategory')
    .select('*')
    .eq('business_id', business.id)
    .eq('is_active', true)
    .order('sort_order', { ascending: true })

  if (categoryId) {
    q = q.eq('category_id', categoryId)
  }

  const { data, error } = await q
  if (error) throw new Error(error.message)

  return sortByCatalogPriority(
    (data || []).map((row: Record<string, unknown>) => ({
      id: Number(row.id),
      category_id: Number(row.category_id),
      name: String(row.name),
      image_base64: null,
      sort_order: row.sort_order == null ? null : Number(row.sort_order),
      active: Boolean(row.is_active ?? true),
      created_at: String(row.created_at ?? new Date().toISOString()),
    })),
  )
}

export function mapServiceToProduct(row: Record<string, unknown>): Product {
  const metadata =
    row.metadata && typeof row.metadata === 'object'
      ? (row.metadata as Record<string, unknown>)
      : {}

  const hidePrice = Boolean(row.hidePrice ?? row.hide_price ?? false)
  const price = hidePrice ? 0 : Number(row.price ?? 0)
  const isUnlimited = Boolean(row.is_unlimited_stock ?? true)
  const stockQty = Number(row.stock_quantity ?? metadata.stock ?? 0)
  const images = getProductImages({
    image: row.image ? String(row.image) : null,
    metadata,
  })

  return {
    id: Number(row.id),
    brand_id: Number(row.category_id ?? 0),
    subcategory_id: Number(row.subcategory_id ?? 0),
    name: String(row.title ?? row.name ?? ''),
    description: row.description ? String(row.description) : null,
    price,
    image_base64: images[0] ?? null,
    images,
    stock: isUnlimited ? 9999 : stockQty,
    is_unlimited_stock: isUnlimited,
    featured: Boolean(metadata.featured ?? false),
    active: Boolean(row.is_active ?? true),
    created_at: String(row.created_at ?? new Date().toISOString()),
    hide_price: hidePrice,
  }
}

export async function fetchProductsBySlug(
  slug: string,
  filters?: { subcategoryId?: number; search?: string; featured?: boolean },
): Promise<Product[]> {
  const business = await getBusinessBySlug(slug)
  const { data, error } = await supabase
    .from('service')
    .select('*')
    .eq('business_id', business.id)
    .eq('is_active', true)
    .order('id', { ascending: false })

  if (error) throw new Error(error.message)

  let list = (data || []).map((row) => mapServiceToProduct(row as Record<string, unknown>))

  if (filters?.subcategoryId) {
    list = list.filter((p) => p.subcategory_id === filters.subcategoryId)
  }
  if (filters?.featured) {
    list = list.filter((p) => p.featured)
  }
  if (filters?.search) {
    const q = filters.search.toLowerCase()
    list = list.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        (p.description?.toLowerCase().includes(q) ?? false),
    )
  }

  return list
}

export async function fetchCheckoutConfig(slug: string): Promise<{
  paymentMethods: import('./types').PaymentMethod[]
  shippingMethods: import('./types').ShippingMethod[]
}> {
  const business = await getBusinessBySlug(slug)

  const [{ data: paymentRows }, { data: shippingRows }] = await Promise.all([
    supabase
      .from('business_payment_method')
      .select('*')
      .eq('business_id', business.id)
      .eq('is_enabled', true)
      .order('sort_order', { ascending: true }),
    supabase
      .from('business_shipping_method')
      .select('*')
      .eq('business_id', business.id)
      .eq('is_active', true)
      .order('sort_order', { ascending: true }),
  ])

  const paymentMethods = (paymentRows || []).map((row: Record<string, unknown>) => ({
    id: Number(row.id),
    method_type: String(row.method_type) as import('./types').PaymentMethodType,
    label: String(row.label),
    is_enabled: Boolean(row.is_enabled),
    is_default: Boolean(row.is_default),
    config:
      row.config && typeof row.config === 'object'
        ? (row.config as import('./types').PaymentMethod['config'])
        : {},
  }))

  const shippingMethods = (shippingRows || []).map((row: Record<string, unknown>) => ({
    id: Number(row.id),
    name: String(row.name),
    price: Number(row.price ?? 0),
    is_default: Boolean(row.is_default),
    is_active: Boolean(row.is_active),
  }))

  return { paymentMethods, shippingMethods }
}

export { DEFAULT_THEME }
