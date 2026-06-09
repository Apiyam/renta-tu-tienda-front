import 'server-only'

import { createClient } from '@supabase/supabase-js'
import {
  ALL_CATEGORY_SLUG,
  FEATURED_CATEGORY_SLUG,
  getCategorySlug,
  getSubcategorySlug,
  resolveCategoryIdFromSlug,
  resolveSubcategoryIdFromSlug,
} from './catalogSlugs'
import { FEATURED_CATEGORY_ID } from './catalogFilters'
import { getPublicEnv } from './env'
import { imageSrc } from './format'
import { getProductImages } from './productImages'
import { type OgImageResult, resolveRawImageForOg } from './og-image-utils'
import { mapServiceToProduct } from './storeCatalog'
import type { Category, Subcategory } from './types'

function createServerSupabase() {
  const { supabaseUrl, supabaseAnonKey } = getPublicEnv()
  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error('Supabase no configurado')
  }
  return createClient(supabaseUrl, supabaseAnonKey)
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

function resolveCategoryRawImage(
  categoryId: number | null,
  subcategoryId: number | null,
  categories: Category[],
  subcategories: Subcategory[],
  featuredFallback: string | null,
): string | null {
  if (subcategoryId) {
    const sub = subcategories.find((s) => s.id === subcategoryId)
    if (sub?.image_base64) return sub.image_base64
  }
  if (categoryId === FEATURED_CATEGORY_ID) {
    return featuredFallback
  }
  if (categoryId) {
    const category = categories.find((c) => c.id === categoryId)
    if (category?.image_base64) return category.image_base64
  }
  return null
}

export async function getOgCategoryImage(
  company: string,
  categorySlug: string,
  subcategorySlug?: string,
): Promise<OgImageResult | null> {
  const supabase = createServerSupabase()
  const { data: business } = await supabase
    .from('business')
    .select('id, logo')
    .eq('slug', company)
    .maybeSingle()

  if (!business) return null

  const [categories, subcategories, featuredImage] = await Promise.all([
    fetchCategories(business.id),
    fetchSubcategories(business.id),
    fetchFeaturedProductImage(business.id),
  ])

  const categoryId = resolveCategoryIdFromSlug(categorySlug, categories)
  if (categoryId === undefined) return null

  let subcategoryId: number | null = null
  if (subcategorySlug && categoryId !== null && categoryId !== FEATURED_CATEGORY_ID) {
    const siblings = subcategories.filter((s) => s.category_id === categoryId)
    subcategoryId = resolveSubcategoryIdFromSlug(subcategorySlug, siblings) ?? null
  }

  const raw = resolveCategoryRawImage(
    categoryId,
    subcategoryId,
    categories,
    subcategories,
    featuredImage,
  )

  if (raw) {
    const fromCategory = resolveRawImageForOg(imageSrc(raw))
    if (fromCategory) return fromCategory
  }

  if (business.logo) {
    return resolveRawImageForOg(imageSrc(String(business.logo)))
  }

  return null
}
