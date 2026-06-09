import 'server-only'

import { createClient } from '@supabase/supabase-js'
import { getPublicEnv } from './env'
import { imageSrc } from './format'
import { getProductImages } from './productImages'
import { mapServiceToProduct } from './storeCatalog'

function createServerSupabase() {
  const { supabaseUrl, supabaseAnonKey } = getPublicEnv()
  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error('Supabase no configurado')
  }
  return createClient(supabaseUrl, supabaseAnonKey)
}

async function fetchBusinessId(slug: string): Promise<number | null> {
  const supabase = createServerSupabase()
  const { data } = await supabase
    .from('business')
    .select('id')
    .eq('slug', slug)
    .maybeSingle()

  return data?.id ?? null
}

function parseImagePayload(raw: string): { buffer: Buffer; contentType: string } | null {
  const trimmed = raw.trim()
  if (!trimmed) return null

  if (trimmed.startsWith('data:')) {
    const match = trimmed.match(/^data:([^;]+);base64,(.+)$/i)
    if (!match) return null
    return {
      contentType: match[1] || 'image/jpeg',
      buffer: Buffer.from(match[2], 'base64'),
    }
  }

  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
    return null
  }

  return {
    contentType: 'image/jpeg',
    buffer: Buffer.from(trimmed, 'base64'),
  }
}

export type OgProductImageResult =
  | { kind: 'redirect'; url: string }
  | { kind: 'buffer'; buffer: Buffer; contentType: string }

export async function getOgProductImage(
  company: string,
  productId: string,
): Promise<OgProductImageResult | null> {
  const businessId = await fetchBusinessId(company)
  if (!businessId) return null

  const id = Number(productId)
  if (!Number.isFinite(id)) return null

  const supabase = createServerSupabase()
  const { data } = await supabase
    .from('service')
    .select('*')
    .eq('business_id', businessId)
    .eq('id', id)
    .eq('is_active', true)
    .maybeSingle()

  if (!data) return null

  const product = mapServiceToProduct(data as Record<string, unknown>)
  const images = getProductImages(product)

  for (const img of images) {
    const src = imageSrc(img)
    if (!src) continue
    if (src.startsWith('http://') || src.startsWith('https://')) {
      return { kind: 'redirect', url: src }
    }
    const parsed = parseImagePayload(src)
    if (parsed) {
      return {
        kind: 'buffer',
        buffer: parsed.buffer,
        contentType: parsed.contentType,
      }
    }
  }

  return null
}
