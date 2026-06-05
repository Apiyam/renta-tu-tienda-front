import { stripHtmlToText } from './descriptionHtml'
import { formatPrice, imageSrc } from './format'
import { getProductImages } from './productImages'
import type { Product } from './types'
import type { StoreBranding } from './storeCatalog'
import type { StoreContactInfo } from './contactTypes'

export interface PageSeoConfig {
  title: string
  description: string
  canonicalPath: string
  ogType?: 'website' | 'product' | 'profile'
  image?: string | null
  imageAlt?: string
  siteName?: string
  locale?: string
  robots?: string
  jsonLd?: Record<string, unknown> | Record<string, unknown>[]
  productPrice?: number
  productCurrency?: string
  productAvailability?: 'in stock' | 'out of stock'
}

const DEFAULT_SITE_NAME = 'Tiendita'
const DEFAULT_LOCALE = 'es_MX'
const META_DESCRIPTION_MAX = 160

export function getSiteOrigin(): string {
  const fromEnv = import.meta.env.VITE_SITE_URL?.trim()
  if (fromEnv) return fromEnv.replace(/\/+$/, '')
  if (typeof window !== 'undefined') return window.location.origin
  return ''
}

export function absoluteUrl(path: string): string {
  const origin = getSiteOrigin()
  const normalized = path.startsWith('/') ? path : `/${path}`
  return origin ? `${origin}${normalized}` : normalized
}

export function truncateDescription(text: string, max = META_DESCRIPTION_MAX): string {
  const clean = text.replace(/\s+/g, ' ').trim()
  if (clean.length <= max) return clean
  return `${clean.slice(0, max - 1).trim()}…`
}

/** Open Graph requiere URL absoluta https; data: URLs no son válidas. */
export function resolveOgImageUrl(
  primary?: string | null,
  fallback?: string | null,
): string | undefined {
  for (const candidate of [primary, fallback]) {
    if (!candidate?.trim()) continue
    const src = imageSrc(candidate)
    if (!src || src.startsWith('data:')) continue
    if (src.startsWith('http://') || src.startsWith('https://')) return src
    if (src.startsWith('/')) return absoluteUrl(src)
  }
  return undefined
}

function productAvailability(product: Product): 'in stock' | 'out of stock' {
  if (product.is_unlimited_stock || product.stock > 0) return 'in stock'
  return 'out of stock'
}

function productDescriptionText(product: Product, storeName: string): string {
  const fromHtml = product.description ? stripHtmlToText(product.description) : ''
  if (fromHtml) return fromHtml

  const pricePart = product.hide_price
    ? 'Consulta precio y disponibilidad.'
    : `Desde ${formatPrice(product.price)}.`

  return `${product.name} en ${storeName}. ${pricePart} Pide por WhatsApp desde el catálogo.`
}

export function buildHomeSeo(): PageSeoConfig {
  return {
    title: 'Tiendita — Catálogos en línea para tu negocio',
    description:
      'Crea y comparte tu catálogo digital. Tus clientes exploran productos, arman pedido y te contactan por WhatsApp.',
    canonicalPath: '/',
    ogType: 'website',
    siteName: DEFAULT_SITE_NAME,
    locale: DEFAULT_LOCALE,
    robots: 'index, follow',
  }
}

export function buildStoreCatalogSeo(
  company: string,
  branding: StoreBranding,
): PageSeoConfig {
  const storeName = branding.store_name.trim() || company
  const tagline = branding.tagline?.trim()
  const description = tagline
    ? truncateDescription(
        `${tagline} Explora productos y servicios de ${storeName} y haz tu pedido en línea.`,
      )
    : truncateDescription(
        `Catálogo en línea de ${storeName}. Descubre productos, consulta precios y pide fácil por WhatsApp.`,
      )

  const canonicalPath = `/${company}`
  const url = absoluteUrl(canonicalPath)

  return {
    title: `${storeName} | Catálogo en línea`,
    description,
    canonicalPath,
    ogType: 'website',
    image: resolveOgImageUrl(branding.logo),
    imageAlt: `Logo de ${storeName}`,
    siteName: storeName,
    locale: DEFAULT_LOCALE,
    robots: 'index, follow',
    jsonLd: [
      {
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        name: storeName,
        url,
        description,
        inLanguage: 'es-MX',
      },
      {
        '@context': 'https://schema.org',
        '@type': 'Store',
        name: storeName,
        url,
        image: resolveOgImageUrl(branding.logo),
        description: tagline || description,
      },
    ],
  }
}

export function buildStoreProductSeo(
  company: string,
  branding: StoreBranding,
  product: Product,
): PageSeoConfig {
  const storeName = branding.store_name.trim() || company
  const description = truncateDescription(productDescriptionText(product, storeName))
  const canonicalPath = `/${company}/producto/${product.id}`
  const url = absoluteUrl(canonicalPath)
  const images = getProductImages(product)
  const ogImage = resolveOgImageUrl(images[0], branding.logo)
  const availability = productAvailability(product)

  const jsonLd: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description,
    url,
    image: ogImage ? [ogImage] : undefined,
    brand: {
      '@type': 'Brand',
      name: storeName,
    },
  }

  if (!product.hide_price) {
    jsonLd.offers = {
      '@type': 'Offer',
      price: product.price,
      priceCurrency: 'MXN',
      availability:
        availability === 'in stock'
          ? 'https://schema.org/InStock'
          : 'https://schema.org/OutOfStock',
      url,
      seller: {
        '@type': 'Organization',
        name: storeName,
      },
    }
  }

  return {
    title: `${product.name} | ${storeName}`,
    description,
    canonicalPath,
    ogType: 'product',
    image: ogImage,
    imageAlt: product.name,
    siteName: storeName,
    locale: DEFAULT_LOCALE,
    robots: 'index, follow',
    productPrice: product.hide_price ? undefined : product.price,
    productCurrency: product.hide_price ? undefined : 'MXN',
    productAvailability: availability,
    jsonLd,
  }
}

export function buildStoreContactSeo(
  company: string,
  contact: StoreContactInfo,
): PageSeoConfig {
  const storeName = contact.store_name.trim() || company
  const fromDescription = contact.description
    ? truncateDescription(stripHtmlToText(contact.description))
    : ''
  const description =
    fromDescription ||
    truncateDescription(
      `Contacto de ${storeName}. WhatsApp, ubicaciones, horarios y redes sociales.`,
    )

  const canonicalPath = `/${company}/contacto`
  const url = absoluteUrl(canonicalPath)

  return {
    title: `Contacto | ${storeName}`,
    description,
    canonicalPath,
    ogType: 'profile',
    image: resolveOgImageUrl(contact.logo),
    imageAlt: `Contacto de ${storeName}`,
    siteName: storeName,
    locale: DEFAULT_LOCALE,
    robots: 'index, follow',
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'ContactPage',
      name: `Contacto — ${storeName}`,
      url,
      description,
      mainEntity: {
        '@type': 'Store',
        name: storeName,
        telephone: contact.whatsapp || undefined,
        email: contact.email || undefined,
      },
    },
  }
}
