import 'server-only'

import { createClient } from '@supabase/supabase-js'
import { getPublicEnv } from './env'
import { imageSrc } from './format'
import { getProductImages } from './productImages'
import { type OgImageResult, resolveRawImageForOg } from './og-image-utils'
import { mapServiceToProduct } from './storeCatalog'

function createServerSupabase() {
  const { supabaseUrl, supabaseAnonKey } = getPublicEnv()
  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error('Supabase no configurado')
  }
  return createClient(supabaseUrl, supabaseAnonKey)
}

export type OgProductImageResult = OgImageResult

export async function getOgProductImage(
  company: string,
  productId: string,
): Promise<OgProductImageResult | null> {
  const supabase = createServerSupabase()
  const { data: business } = await supabase
    .from('business')
    .select('id')
    .eq('slug', company)
    .maybeSingle()

  if (!business) return null

  const id = Number(productId)
  if (!Number.isFinite(id)) return null

  const { data } = await supabase
    .from('service')
    .select('*')
    .eq('business_id', business.id)
    .eq('id', id)
    .eq('is_active', true)
    .maybeSingle()

  if (!data) return null

  const product = mapServiceToProduct(data as Record<string, unknown>)
  const images = getProductImages(product)

  for (const img of images) {
    const result = resolveRawImageForOg(imageSrc(img))
    if (result) return result
  }

  return null
}
