import 'server-only'

import { catalogCategoryPath } from './catalogSlugs'
import { parseCatalogSettingsFromConfig, resolveCatalogDefaults } from './catalogSettings'
import type { Category, Subcategory } from './types'
import { createClient } from '@supabase/supabase-js'
import { getPublicEnv } from './env'

function createServerSupabase() {
  const { supabaseUrl, supabaseAnonKey } = getPublicEnv()
  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error('Supabase no configurado')
  }
  return createClient(supabaseUrl, supabaseAnonKey)
}

async function fetchBusinessConfig(slug: string) {
  const supabase = createServerSupabase()
  const { data } = await supabase
    .from('business')
    .select('id, config')
    .eq('slug', slug)
    .maybeSingle()

  return data as { id: number; config: unknown } | null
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

  return (data ?? []) as Subcategory[]
}

async function hasFeaturedProducts(businessId: number): Promise<boolean> {
  const supabase = createServerSupabase()
  const { count } = await supabase
    .from('service')
    .select('id', { count: 'exact', head: true })
    .eq('business_id', businessId)
    .eq('is_active', true)
    .eq('featured', true)

  return (count ?? 0) > 0
}

/** Ruta de categoría principal al entrar a /{tienda}, o null si debe mostrarse el catálogo completo. */
export async function getStoreEntryRedirectPath(company: string): Promise<string | null> {
  try {
    const business = await fetchBusinessConfig(company)
    if (!business) return null

    const [categories, subcategories, featured] = await Promise.all([
      fetchCategories(business.id),
      fetchSubcategories(business.id),
      hasFeaturedProducts(business.id),
    ])

    const settings = parseCatalogSettingsFromConfig(business.config)
    const { defaultCategoryId } = resolveCatalogDefaults(settings, featured, categories)

    if (defaultCategoryId === null) return null

    return catalogCategoryPath(
      company,
      defaultCategoryId,
      categories,
      null,
      subcategories,
    )
  } catch {
    return null
  }
}
