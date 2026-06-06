export interface OgMeta {
  title: string
  description: string
  url: string
  type: 'website' | 'product' | 'profile'
  siteName: string
  image?: string
  imageAlt?: string
  locale?: string
}

const DEFAULT_SITE = 'Renta tu tienda'
const DEFAULT_DESC =
  'Utiliza tu WhatsApp con una tienda en línea donde tus clientes ven tus productos y te ordenan fácilmente. Crea tu tiendita en minutos.'

export function getSiteOrigin(): string {
  const fromEnv =
    process.env.VITE_SITE_URL?.trim() ||
    process.env.SITE_URL?.trim() ||
    process.env.VERCEL_URL?.trim()

  if (!fromEnv) return ''
  if (fromEnv.startsWith('http')) return fromEnv.replace(/\/+$/, '')
  return `https://${fromEnv.replace(/\/+$/, '')}`
}

export function absoluteUrl(path: string): string {
  const origin = getSiteOrigin()
  const normalized = path.startsWith('/') ? path : `/${path}`
  return origin ? `${origin}${normalized}` : normalized
}

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
}

export function truncate(text: string, max = 160): string {
  const clean = text.replace(/\s+/g, ' ').trim()
  if (clean.length <= max) return clean
  return `${clean.slice(0, max - 1).trim()}…`
}

export function stripHtml(text: string): string {
  return text.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()
}

export function resolveImageUrl(raw: string | null | undefined, origin: string): string | undefined {
  if (!raw?.trim()) return undefined
  const value = raw.trim()
  if (value.startsWith('data:')) return undefined
  if (value.startsWith('http://') || value.startsWith('https://')) return value
  if (value.startsWith('/')) return origin ? `${origin}${value}` : value
  return undefined
}

export function defaultOgImage(origin: string): string {
  return origin ? `${origin}/og/home.jpg` : '/og/home.jpg'
}

export function buildHomeOg(origin: string): OgMeta {
  return {
    title: DEFAULT_SITE,
    description: DEFAULT_DESC,
    url: origin ? `${origin}/` : '/',
    type: 'website',
    siteName: DEFAULT_SITE,
    image: defaultOgImage(origin),
    imageAlt: DEFAULT_SITE,
    locale: 'es_MX',
  }
}

export function renderOgHtml(meta: OgMeta, redirectPath: string): string {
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
    <meta property="og:image:type" content="image/jpeg" />
    <meta name="twitter:image" content="${image}" />
    <meta name="twitter:image:alt" content="${imageAlt}" />`
    : ''

  return `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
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
<body>
  <p><a href="${redirect}">${title}</a></p>
</body>
</html>`
}

export type ParsedSharePath =
  | { kind: 'home' }
  | { kind: 'store'; slug: string }
  | { kind: 'product'; slug: string; productId: string }
  | { kind: 'contact'; slug: string }

export function parseSharePath(pathname: string): ParsedSharePath | null {
  const segments = pathname.split('/').filter(Boolean)
  if (segments.length === 0) return { kind: 'home' }
  if (segments.length === 1) return { kind: 'store', slug: segments[0]! }
  if (segments.length === 2 && segments[1] === 'contacto') {
    return { kind: 'contact', slug: segments[0]! }
  }
  if (segments.length === 3 && segments[1] === 'producto') {
    return { kind: 'product', slug: segments[0]!, productId: segments[2]! }
  }
  return null
}

interface BusinessRow {
  id: number
  name: string
  slogan: string | null
  description: string | null
  logo: string | null
  slug: string | null
}

interface ServiceRow {
  id: number
  title?: string | null
  name?: string | null
  description?: string | null
  image?: string | null
  metadata?: { images?: unknown } | null
  hide_price?: boolean | null
  hidePrice?: boolean | null
  price?: number | null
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

async function supabaseFetch<T>(path: string): Promise<T[]> {
  const base = process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL
  const key = process.env.VITE_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY

  if (!base || !key) throw new Error('Supabase no configurado')

  const res = await fetch(`${base.replace(/\/+$/, '')}/rest/v1/${path}`, {
    headers: {
      apikey: key,
      Authorization: `Bearer ${key}`,
    },
  })

  if (!res.ok) throw new Error(`Supabase ${res.status}`)
  return (await res.json()) as T[]
}

async function fetchBusiness(slug: string): Promise<BusinessRow | null> {
  const rows = await supabaseFetch<BusinessRow>(
    `business?slug=eq.${encodeURIComponent(slug)}&select=id,name,slogan,description,logo,slug&limit=1`,
  )
  return rows[0] ?? null
}

async function fetchProduct(businessId: number, productId: string): Promise<ServiceRow | null> {
  const id = encodeURIComponent(productId)
  const rows = await supabaseFetch<ServiceRow>(
    `service?business_id=eq.${businessId}&id=eq.${id}&is_active=eq.true&select=id,title,name,description,image,metadata,hide_price,price&limit=1`,
  )
  return rows[0] ?? null
}

export async function resolveOgForPath(pathname: string): Promise<OgMeta> {
  const origin = getSiteOrigin()
  const parsed = parseSharePath(pathname)

  if (!parsed || parsed.kind === 'home') return buildHomeOg(origin)

  const business = await fetchBusiness(parsed.slug)
  if (!business) return buildHomeOg(origin)

  const storeName = business.name?.trim() || parsed.slug
  const storeDesc =
    truncate(stripHtml(business.description || '') || business.slogan?.trim() || `Catálogo en línea de ${storeName}.`)
  const storeImage = resolveImageUrl(business.logo, origin) || defaultOgImage(origin)
  const storeUrl = absoluteUrl(`/${parsed.slug}`)

  if (parsed.kind === 'store') {
    return {
      title: storeName,
      description: storeDesc,
      url: storeUrl,
      type: 'website',
      siteName: storeName,
      image: storeImage,
      imageAlt: storeName,
      locale: 'es_MX',
    }
  }

  if (parsed.kind === 'contact') {
    return {
      title: storeName,
      description: storeDesc,
      url: absoluteUrl(`/${parsed.slug}/contacto`),
      type: 'profile',
      siteName: storeName,
      image: storeImage,
      imageAlt: storeName,
      locale: 'es_MX',
    }
  }

  const product = await fetchProduct(business.id, parsed.productId)
  if (!product) {
    return {
      title: storeName,
      description: storeDesc,
      url: storeUrl,
      type: 'website',
      siteName: storeName,
      image: storeImage,
      imageAlt: storeName,
      locale: 'es_MX',
    }
  }

  const productName = (product.title || product.name || 'Producto').trim()
  const productDesc = truncate(
    stripHtml(product.description || '') || `${productName} — ${storeName}`,
  )
  const images = productImages(product)
  const productImage =
    images.map((img) => resolveImageUrl(img, origin)).find(Boolean) || storeImage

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
