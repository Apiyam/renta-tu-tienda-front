import type { VercelRequest, VercelResponse } from '@vercel/node'

interface OgMeta {
  title: string
  description: string
  url: string
  type: string
  siteName: string
  image?: string
  imageAlt?: string
  locale?: string
}

interface BusinessRow {
  id: number
  name: string
  slogan: string | null
  description: string | null
  logo: string | null
}

interface ServiceRow {
  id: number
  title?: string | null
  name?: string | null
  description?: string | null
  image?: string | null
  metadata?: { images?: unknown } | null
}

function getSiteOrigin(): string {
  const fromEnv = process.env.VITE_SITE_URL?.trim() || process.env.SITE_URL?.trim()
  if (fromEnv) {
    return fromEnv.startsWith('http') ? fromEnv.replace(/\/+$/, '') : `https://${fromEnv.replace(/\/+$/, '')}`
  }
  const vercel = process.env.VERCEL_URL?.trim()
  if (vercel) return `https://${vercel.replace(/\/+$/, '')}`
  return 'https://rentatutienda.com'
}

function absoluteUrl(path: string): string {
  const origin = getSiteOrigin()
  const normalized = path.startsWith('/') ? path : `/${path}`
  return `${origin}${normalized}`
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
}

function truncate(text: string, max = 160): string {
  const clean = text.replace(/\s+/g, ' ').trim()
  if (clean.length <= max) return clean
  return `${clean.slice(0, max - 1).trim()}…`
}

function stripHtml(text: string): string {
  return text.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()
}

function resolveImageUrl(raw: string | null | undefined, origin: string): string | undefined {
  if (!raw?.trim()) return undefined
  const value = raw.trim()
  if (value.startsWith('data:')) return undefined
  if (value.startsWith('http://') || value.startsWith('https://')) return value
  if (value.startsWith('/')) return `${origin}${value}`
  return undefined
}

function defaultOgImage(origin: string): string {
  return `${origin}/og/home.jpg`
}

function buildHomeOg(origin: string): OgMeta {
  return {
    title: 'Renta tu tienda — Tu WhatsApp como punto de venta',
    description:
      'Utiliza tu WhatsApp con una tienda en línea donde tus clientes ven tus productos y te ordenan fácilmente.',
    url: `${origin}/`,
    type: 'website',
    siteName: 'Renta tu tienda',
    image: defaultOgImage(origin),
    imageAlt: 'Renta tu tienda',
    locale: 'es_MX',
  }
}

function renderOgHtml(meta: OgMeta, redirectPath: string): string {
  const title = escapeHtml(meta.title)
  const description = escapeHtml(meta.description)
  const url = escapeHtml(meta.url)
  const siteName = escapeHtml(meta.siteName)
  const type = escapeHtml(meta.type)
  const locale = escapeHtml(meta.locale || 'es_MX')
  const image = meta.image ? escapeHtml(meta.image) : ''
  const imageAlt = escapeHtml(meta.imageAlt || meta.title)
  const redirect = escapeHtml(redirectPath)

  const imageTags = image
    ? `
    <meta property="og:image" content="${image}" />
    <meta property="og:image:secure_url" content="${image}" />
    <meta property="og:image:alt" content="${imageAlt}" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta name="twitter:image" content="${image}" />`
    : ''

  return `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="utf-8" />
  <title>${title}</title>
  <meta name="description" content="${description}" />
  <link rel="canonical" href="${url}" />
  <meta property="og:title" content="${title}" />
  <meta property="og:description" content="${description}" />
  <meta property="og:url" content="${url}" />
  <meta property="og:type" content="${type}" />
  <meta property="og:site_name" content="${siteName}" />
  <meta property="og:locale" content="${locale}" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${title}" />
  <meta name="twitter:description" content="${description}" />${imageTags}
  <meta http-equiv="refresh" content="0;url=${redirect}" />
</head>
<body><p><a href="${redirect}">${title}</a></p></body>
</html>`
}

type ParsedPath =
  | { kind: 'home' }
  | { kind: 'store'; slug: string }
  | { kind: 'product'; slug: string; productId: string }
  | { kind: 'contact'; slug: string }

function parseSharePath(pathname: string): ParsedPath | null {
  const segments = pathname.split('/').filter(Boolean)
  if (segments.length === 0) return { kind: 'home' }
  if (segments.length === 1) return { kind: 'store', slug: segments[0]! }
  if (segments.length === 2 && segments[1] === 'contacto') return { kind: 'contact', slug: segments[0]! }
  if (segments.length === 3 && segments[1] === 'producto') {
    return { kind: 'product', slug: segments[0]!, productId: segments[2]! }
  }
  return null
}

async function supabaseFetch<T>(path: string): Promise<T[]> {
  const base = process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL
  const key = process.env.VITE_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY
  if (!base || !key) throw new Error('Supabase no configurado')

  const res = await fetch(`${base.replace(/\/+$/, '')}/rest/v1/${path}`, {
    headers: { apikey: key, Authorization: `Bearer ${key}` },
  })
  if (!res.ok) throw new Error(`Supabase ${res.status}`)
  return (await res.json()) as T[]
}

async function fetchBusiness(slug: string): Promise<BusinessRow | null> {
  const rows = await supabaseFetch<BusinessRow>(
    `business?slug=eq.${encodeURIComponent(slug)}&select=id,name,slogan,description,logo&limit=1`,
  )
  return rows[0] ?? null
}

async function fetchProduct(businessId: number, productId: string): Promise<ServiceRow | null> {
  const rows = await supabaseFetch<ServiceRow>(
    `service?business_id=eq.${businessId}&id=eq.${encodeURIComponent(productId)}&is_active=eq.true&select=id,title,name,description,image,metadata&limit=1`,
  )
  return rows[0] ?? null
}

function productImages(row: ServiceRow): string[] {
  const meta = row.metadata?.images
  if (Array.isArray(meta)) {
    const list = meta.filter((v): v is string => typeof v === 'string' && v.trim().length > 0)
    if (list.length) return list
  }
  if (row.image?.trim()) return [row.image]
  return []
}

async function resolveOgForPath(pathname: string): Promise<OgMeta> {
  const origin = getSiteOrigin()
  const parsed = parseSharePath(pathname)
  if (!parsed || parsed.kind === 'home') return buildHomeOg(origin)

  const business = await fetchBusiness(parsed.slug)
  if (!business) return buildHomeOg(origin)

  const storeName = business.name?.trim() || parsed.slug
  const storeDesc = truncate(
    stripHtml(business.description || '') ||
      business.slogan?.trim() ||
      `Catálogo en línea de ${storeName}.`,
  )
  const storeImage = resolveImageUrl(business.logo, origin) || defaultOgImage(origin)
  const storeUrl = absoluteUrl(`/${parsed.slug}`)

  if (parsed.kind === 'store' || parsed.kind === 'contact') {
    return {
      title: storeName,
      description: storeDesc,
      url: parsed.kind === 'contact' ? absoluteUrl(`/${parsed.slug}/contacto`) : storeUrl,
      type: parsed.kind === 'contact' ? 'profile' : 'website',
      siteName: storeName,
      image: storeImage,
      imageAlt: storeName,
      locale: 'es_MX',
    }
  }

  const product = await fetchProduct(business.id, parsed.productId)
  if (!product) {
    return { title: storeName, description: storeDesc, url: storeUrl, type: 'website', siteName: storeName, image: storeImage, imageAlt: storeName, locale: 'es_MX' }
  }

  const productName = (product.title || product.name || 'Producto').trim()
  const productDesc = truncate(stripHtml(product.description || '') || `${productName} — ${storeName}`)
  const images = productImages(product)
  const productImage = images.map((img) => resolveImageUrl(img, origin)).find(Boolean) || storeImage

  return {
    title: productName,
    description: productDesc,
    url: absoluteUrl(`/${parsed.slug}/producto/${parsed.productId}`),
    type: 'product',
    siteName: storeName,
    image: productImage,
    imageAlt: productName,
    locale: 'es_MX',
  }
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const rawPath = typeof req.query.path === 'string' ? req.query.path : '/'
  const path = rawPath.startsWith('/') ? rawPath : `/${rawPath}`
  const origin = getSiteOrigin()
  const redirectTarget = `${origin}${path}`

  try {
    const meta = await resolveOgForPath(path)
    const html = renderOgHtml(meta, redirectTarget)
    res.setHeader('Content-Type', 'text/html; charset=utf-8')
    res.setHeader('Cache-Control', 'public, s-maxage=3600, stale-while-revalidate=86400')
    return res.status(200).send(html)
  } catch {
    const html = renderOgHtml(buildHomeOg(origin), redirectTarget)
    res.setHeader('Content-Type', 'text/html; charset=utf-8')
    return res.status(200).send(html)
  }
}
