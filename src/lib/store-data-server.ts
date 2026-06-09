import 'server-only'

import { createClient } from '@supabase/supabase-js'
import type { Metadata } from 'next'
import { FEATURED_CATEGORY_ID } from './catalogFilters'
import {
  ALL_CATEGORY_SLUG,
  FEATURED_CATEGORY_SLUG,
  getCategorySlug,
  getSubcategorySlug,
  resolveCategoryIdFromSlug,
  resolveCategorySeoLabel,
  resolveSubcategoryIdFromSlug,
} from './catalogSlugs'
import { getPublicEnv } from './env'
import { pageSeoToMetadata } from './metadata'
import {
  buildHomeSeo,
  buildStoreCatalogSeo,
  buildStoreCategorySeo,
  buildStoreContactSeo,
  buildStoreProductSeo,
  resolveCategoryOgImageUrl,
  resolveStoreShareImage,
  absoluteUrl,
} from './seo'
import type { StoreBranding } from './storeCatalog'
import { DEFAULT_THEME, parseBusinessConfig } from './theme'
import type { Category, Product, Subcategory } from './types'
import { mapServiceToProduct } from './storeCatalog'
import { parseCatalogSettingsFromConfig } from './catalogSettings'
import { getProductImages } from './productImages'

function createServerSupabase() {
  const { supabaseUrl, supabaseAnonKey } = getPublicEnv()
  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error('Supabase no configurado')
  }
  return createClient(supabaseUrl, supabaseAnonKey)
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

function mapCategoryRow(row: Record<string, unknown>): Category {
  return {
    id: Number(row.id),
    name: String(row.name ?? ''),
    emoji: row.emoji ? String(row.emoji) : null,
    image_base64: row.image_base64
      ? String(row.image_base64)
      : row.image
        ? String(row.image)
        : null,
    sort_order: row.sort_order == null ? null : Number(row.sort_order),
    active: Boolean(row.is_active ?? row.active ?? true),
    created_at: String(row.created_at ?? new Date().toISOString()),
  }
}

function mapSubcategoryRow(row: Record<string, unknown>): Subcategory {
  return {
    id: Number(row.id),
    category_id: Number(row.category_id),
    name: String(row.name ?? ''),
    image_base64: row.image_base64
      ? String(row.image_base64)
      : row.image
        ? String(row.image)
        : null,
    sort_order: row.sort_order == null ? null : Number(row.sort_order),
    active: Boolean(row.is_active ?? row.active ?? true),
    created_at: String(row.created_at ?? new Date().toISOString()),
  }
}

async function fetchBusiness(slug: string): Promise<BusinessRow | null> {
  const supabase = createServerSupabase()
  const { data, error } = await supabase
    .from('business')
    .select('id, name, slogan, description, logo, slug, config, whatsapp, contact, email')
    .eq('slug', slug)
    .maybeSingle()

  if (error || !data) return null
  return data as BusinessRow
}

function mapBranding(business: BusinessRow): StoreBranding {
  const theme = parseBusinessConfig(business.config) ?? DEFAULT_THEME
  return {
    id: business.id,
    store_name: business.name?.trim() || business.slug || 'Tienda',
    tagline: business.slogan,
    description: business.description,
    logo: business.logo,
    theme,
    whatsapp: business.whatsapp,
    catalogSettings: parseCatalogSettingsFromConfig(business.config),
  }
}

async function fetchCategories(businessId: number): Promise<Category[]> {
  const supabase = createServerSupabase()
  const { data } = await supabase
    .from('category')
    .select('*')
    .eq('business_id', businessId)
    .eq('is_active', true)
    .order('sort_order', { ascending: true, nullsFirst: false })

  return (data ?? []).map((row) => mapCategoryRow(row as Record<string, unknown>))
}

async function fetchSubcategories(businessId: number): Promise<Subcategory[]> {
  const supabase = createServerSupabase()
  const { data } = await supabase
    .from('subcategory')
    .select('*')
    .eq('business_id', businessId)
    .eq('is_active', true)
    .order('sort_order', { ascending: true, nullsFirst: false })

  return (data ?? []).map((row) => mapSubcategoryRow(row as Record<string, unknown>))
}

async function fetchFeaturedProductImage(businessId: number): Promise<string | null> {
  const supabase = createServerSupabase()
  const { data } = await supabase
    .from('service')
    .select('*')
    .eq('business_id', businessId)
    .eq('is_active', true)
    .order('id', { ascending: false })
    .limit(40)

  for (const row of data ?? []) {
    const product = mapServiceToProduct(row as Record<string, unknown>)
    if (!product.featured) continue
    const images = getProductImages(product)
    if (images[0]) return images[0]
  }

  return null
}

async function fetchProduct(businessId: number, productId: string): Promise<Product | null> {
  const supabase = createServerSupabase()
  const id = Number(productId)
  if (!Number.isFinite(id)) return null

  const { data, error } = await supabase
    .from('service')
    .select('*')
    .eq('business_id', businessId)
    .eq('id', id)
    .eq('is_active', true)
    .maybeSingle()

  if (error || !data) return null

  return mapServiceToProduct(data as Record<string, unknown>)
}

function fallbackMetadata(config: ReturnType<typeof buildHomeSeo>): Metadata {
  return pageSeoToMetadata(config)
}

export function getHomeMetadata(): Metadata {
  return pageSeoToMetadata(buildHomeSeo())
}

export async function getStoreSeoConfig(company: string) {
  try {
    const business = await fetchBusiness(company)
    if (!business) return buildHomeSeo()
    const branding = mapBranding(business)
    return buildStoreCatalogSeo(company, branding)
  } catch {
    return buildHomeSeo()
  }
}

export async function getStoreMetadata(company: string): Promise<Metadata> {
  return pageSeoToMetadata(await getStoreSeoConfig(company))
}

export async function getStoreProductSeoConfig(company: string, productId: string) {
  try {
    const business = await fetchBusiness(company)
    if (!business) return buildHomeSeo()

    const branding = mapBranding(business)
    const product = await fetchProduct(business.id, productId)
    if (!product) return buildStoreCatalogSeo(company, branding)

    return buildStoreProductSeo(company, branding, product)
  } catch {
    return buildHomeSeo()
  }
}

export async function getStoreProductMetadata(
  company: string,
  productId: string,
): Promise<Metadata> {
  return pageSeoToMetadata(await getStoreProductSeoConfig(company, productId))
}

export async function getStoreCategorySeoConfig(
  company: string,
  categorySlug: string,
  subcategorySlug?: string,
) {
  try {
    const business = await fetchBusiness(company)
    if (!business) return buildHomeSeo()

    const branding = mapBranding(business)
    const [categories, subcategories, featuredImage] = await Promise.all([
      fetchCategories(business.id),
      fetchSubcategories(business.id),
      fetchFeaturedProductImage(business.id),
    ])

    if (categorySlug === ALL_CATEGORY_SLUG) {
      const label = 'Todos los productos'
      const canonicalPath = `/${company}/categoria/${ALL_CATEGORY_SLUG}`
      const image =
        resolveStoreShareImage(branding.logo) ?? absoluteUrl('/og/home.jpg')
      return buildStoreCategorySeo(company, branding, label, canonicalPath, image)
    }

    const categoryId = resolveCategoryIdFromSlug(categorySlug, categories)
    if (categoryId === undefined) {
      return buildStoreCatalogSeo(company, branding)
    }

    let subcategoryId: number | null = null
    if (subcategorySlug && categoryId !== null && categoryId !== FEATURED_CATEGORY_ID) {
      const siblings = subcategories.filter((s) => s.category_id === categoryId)
      const resolvedSub = resolveSubcategoryIdFromSlug(subcategorySlug, siblings)
      if (resolvedSub === undefined) {
        return buildStoreCatalogSeo(company, branding)
      }
      subcategoryId = resolvedSub
    }

    const label = resolveCategorySeoLabel(categoryId, subcategoryId, categories, subcategories)
    if (!label) return buildStoreCatalogSeo(company, branding)

    let canonicalPath = `/${company}`
    if (categoryId === FEATURED_CATEGORY_ID) {
      canonicalPath = `/${company}/categoria/${FEATURED_CATEGORY_SLUG}`
    } else if (categoryId) {
      const category = categories.find((c) => c.id === categoryId)
      if (category) {
        const catSlug = getCategorySlug(category, categories)
        if (subcategoryId) {
          const siblings = subcategories.filter((s) => s.category_id === categoryId)
          const sub = siblings.find((s) => s.id === subcategoryId)
          if (sub) {
            const subSlug = getSubcategorySlug(sub, siblings)
            canonicalPath = `/${company}/categoria/${catSlug}/${subSlug}`
          } else {
            canonicalPath = `/${company}/categoria/${catSlug}`
          }
        } else {
          canonicalPath = `/${company}/categoria/${catSlug}`
        }
      }
    }

    const categoryImage = resolveCategoryOgImageUrl(
      company,
      categorySlug,
      categoryId,
      subcategoryId,
      categories,
      subcategories,
      branding.logo,
      subcategorySlug,
      featuredImage,
    )

    return buildStoreCategorySeo(company, branding, label, canonicalPath, categoryImage)
  } catch {
    return buildHomeSeo()
  }
}

export async function getStoreCategoryMetadata(
  company: string,
  categorySlug: string,
  subcategorySlug?: string,
): Promise<Metadata> {
  return pageSeoToMetadata(await getStoreCategorySeoConfig(company, categorySlug, subcategorySlug))
}

export async function getStoreContactMetadata(company: string): Promise<Metadata> {
  try {
    const business = await fetchBusiness(company)
    if (!business) return fallbackMetadata(buildHomeSeo())

    const theme = parseBusinessConfig(business.config) ?? DEFAULT_THEME
    const contact = {
      id: business.id,
      store_name: business.name?.trim() || company,
      tagline: business.slogan,
      description: business.description,
      logo: business.logo,
      theme,
      whatsapp: business.whatsapp,
      contact_name: business.contact,
      email: business.email,
      socials: { ig: '', fb: '', tt: '', lk: '', yt: '', other: '' },
      hours: [],
      locations: [],
      gallery_images: [],
    }

    return pageSeoToMetadata(buildStoreContactSeo(company, contact))
  } catch {
    return fallbackMetadata(buildHomeSeo())
  }
}

export async function getStoreCartMetadata(company: string): Promise<Metadata> {
  try {
    const business = await fetchBusiness(company)
    if (!business) return fallbackMetadata(buildHomeSeo())
    const storeName = business.name?.trim() || company
    return {
      title: `Carrito — ${storeName}`,
      description: `Revisa tu pedido en ${storeName}.`,
      robots: 'noindex, nofollow',
    }
  } catch {
    return { title: 'Carrito', robots: 'noindex, nofollow' }
  }
}
