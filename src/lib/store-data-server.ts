import 'server-only'

import { createClient } from '@supabase/supabase-js'
import type { Metadata } from 'next'
import { FEATURED_CATEGORY_ID } from './catalogFilters'
import {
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
} from './seo'
import type { StoreBranding } from './storeCatalog'
import { DEFAULT_THEME, parseBusinessConfig } from './theme'
import type { Category, Product, Subcategory } from './types'
import { mapServiceToProduct } from './storeCatalog'
import { parseCatalogSettingsFromConfig } from './catalogSettings'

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

interface ServiceRow {
  id: number
  title: string | null
  name: string | null
  description: string | null
  image: string | null
  metadata: { images?: string[] } | null
  price: number | null
  hide_price: boolean | null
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
    .select('id, name, emoji, image_base64, sort_order, active, created_at')
    .eq('business_id', businessId)
    .eq('active', true)
    .order('sort_order', { ascending: true, nullsFirst: false })

  return (data ?? []) as Category[]
}

async function fetchSubcategories(businessId: number): Promise<Subcategory[]> {
  const supabase = createServerSupabase()
  const { data } = await supabase
    .from('subcategory')
    .select('id, category_id, name, image_base64, sort_order, active, created_at')
    .eq('business_id', businessId)
    .eq('active', true)
    .order('sort_order', { ascending: true, nullsFirst: false })

  return (data ?? []) as Subcategory[]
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

function resolveCategoryShareImage(
  categoryId: number | null,
  subcategoryId: number | null,
  categories: Category[],
  subcategories: Subcategory[],
): string | null {
  if (subcategoryId) {
    const sub = subcategories.find((s) => s.id === subcategoryId)
    if (sub?.image_base64) return sub.image_base64
  }
  if (categoryId === FEATURED_CATEGORY_ID) return null
  if (categoryId) {
    const category = categories.find((c) => c.id === categoryId)
    if (category?.image_base64) return category.image_base64
  }
  return null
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
    const [categories, subcategories] = await Promise.all([
      fetchCategories(business.id),
      fetchSubcategories(business.id),
    ])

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

    const categoryImage = resolveCategoryShareImage(
      categoryId,
      subcategoryId,
      categories,
      subcategories,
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
