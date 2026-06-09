import { resolveSiteOrigin } from './env'
import { stripHtmlToText } from './descriptionHtml'
import { imageSrc } from './format'
import { getProductImages } from './productImages'
import type { Category, Product, Subcategory } from './types'
import type { StoreBranding } from './storeCatalog'
import type { StoreContactInfo } from './contactTypes'
import { FEATURED_CATEGORY_ID } from './catalogFilters'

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

const DEFAULT_SITE_NAME = 'Renta tu tienda'
const DEFAULT_LOCALE = 'es_MX'
const META_DESCRIPTION_MAX = 160

export function getSiteOrigin(): string {
  return resolveSiteOrigin()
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

function toPlainDescription(value: string | null | undefined): string {
  if (!value?.trim()) return ''
  return stripHtmlToText(value).trim()
}

/** Open Graph requiere URL absoluta https; data: URLs no sirven para previews. */
export function resolveShareImageUrl(raw?: string | null): string | undefined {
  if (!raw?.trim()) return undefined
  const src = imageSrc(raw)
  if (!src || src.startsWith('data:')) return undefined
  if (src.startsWith('http://') || src.startsWith('https://')) return src
  if (src.startsWith('/')) return absoluteUrl(src)
  return undefined
}

/** Logo de la tienda para compartir catálogo. */
export function resolveStoreShareImage(logo?: string | null): string | undefined {
  return resolveShareImageUrl(logo)
}

/** Primera imagen del producto con URL pública; si no hay, logo de la tienda. */
export function resolveProductShareImage(
  product: Product,
  storeLogo?: string | null,
): string | undefined {
  const images = getProductImages(product)
  for (const img of images) {
    const url = resolveShareImageUrl(img)
    if (url) return url
  }
  return resolveStoreShareImage(storeLogo)
}

/** URL OG del producto: HTTPS directa, proxy para base64, o logo de tienda. */
export function resolveProductOgImageUrl(
  company: string,
  product: Product,
  storeLogo?: string | null,
): string {
  const images = getProductImages(product)
  for (const img of images) {
    const url = resolveShareImageUrl(img)
    if (url) return url
  }
  if (images.length > 0) {
    return absoluteUrl(
      `/api/og/product-image?company=${encodeURIComponent(company)}&id=${product.id}`,
    )
  }
  return resolveStoreShareImage(storeLogo) ?? absoluteUrl('/og/home.jpg')
}

function productAvailability(product: Product): 'in stock' | 'out of stock' {
  if (product.is_unlimited_stock || product.stock > 0) return 'in stock'
  return 'out of stock'
}

function storeDescriptionText(branding: StoreBranding, storeName: string): string {
  const fromDescription = toPlainDescription(branding.description)
  if (fromDescription) return fromDescription

  const tagline = branding.tagline?.trim()
  if (tagline) return tagline

  return `Catálogo en línea de ${storeName}.`
}

function categoryDescriptionText(categoryLabel: string, storeName: string): string {
  return `${categoryLabel} en ${storeName}. Explora el catálogo y pide por WhatsApp.`
}

function resolveCategoryRawImage(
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

/** URL OG de categoría: HTTPS directa, proxy para base64, o logo de tienda. */
export function resolveCategoryOgImageUrl(
  company: string,
  categorySlug: string,
  categoryId: number | null,
  subcategoryId: number | null,
  categories: Category[],
  subcategories: Subcategory[],
  storeLogo?: string | null,
  subcategorySlug?: string,
  featuredFallbackImage?: string | null,
): string {
  let raw = resolveCategoryRawImage(categoryId, subcategoryId, categories, subcategories)
  if (!raw && categoryId === FEATURED_CATEGORY_ID && featuredFallbackImage) {
    raw = featuredFallbackImage
  }

  if (raw) {
    const publicUrl = resolveShareImageUrl(raw)
    if (publicUrl) return publicUrl

    const params = new URLSearchParams({
      company,
      category: categorySlug,
    })
    if (subcategorySlug) params.set('sub', subcategorySlug)
    return absoluteUrl(`/api/og/category-image?${params.toString()}`)
  }

  return resolveStoreShareImage(storeLogo) ?? absoluteUrl('/og/home.jpg')
}

function productDescriptionText(product: Product, storeName: string): string {
  const fromDescription = toPlainDescription(product.description)
  if (fromDescription) return fromDescription

  return `${product.name} — ${storeName}`
}

export function buildHomeSeo(): PageSeoConfig {
  return {
    title: 'Renta tu tienda — Tu WhatsApp como punto de venta',
    description:
      'Utiliza tu WhatsApp con una tienda en línea donde tus clientes ven tus productos y te ordenan fácilmente. Crea tu tiendita en minutos.',
    canonicalPath: '/',
    ogType: 'website',
    siteName: DEFAULT_SITE_NAME,
    locale: DEFAULT_LOCALE,
    robots: 'index, follow',
    image: absoluteUrl('/og/home.jpg'),
    imageAlt: 'Renta tu tienda — Catálogo en línea con pedidos por WhatsApp',
  }
}

export function buildStoreCatalogSeo(
  company: string,
  branding: StoreBranding,
): PageSeoConfig {
  const storeName = branding.store_name.trim() || company
  const description = truncateDescription(storeDescriptionText(branding, storeName))
  const canonicalPath = `/${company}`
  const url = absoluteUrl(canonicalPath)
  const image = resolveStoreShareImage(branding.logo) ?? absoluteUrl('/og/home.jpg')

  return {
    title: storeName,
    description,
    canonicalPath,
    ogType: 'website',
    image,
    imageAlt: storeName,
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
        image,
        description,
      },
    ],
  }
}

export function buildStoreCategorySeo(
  company: string,
  branding: StoreBranding,
  categoryLabel: string,
  canonicalPath: string,
  image: string,
): PageSeoConfig {
  const storeName = branding.store_name.trim() || company
  const pageTitle = `${storeName} - ${categoryLabel}`
  const description = truncateDescription(categoryDescriptionText(categoryLabel, storeName))
  const url = absoluteUrl(canonicalPath)

  return {
    title: pageTitle,
    description,
    canonicalPath,
    ogType: 'website',
    image,
    imageAlt: categoryLabel,
    siteName: storeName,
    locale: DEFAULT_LOCALE,
    robots: 'index, follow',
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: pageTitle,
      url,
      description,
      image: image ? [image] : undefined,
      isPartOf: {
        '@type': 'Store',
        name: storeName,
        url: absoluteUrl(`/${company}`),
      },
    },
  }
}

export function buildStoreProductSeo(
  company: string,
  branding: StoreBranding,
  product: Product,
): PageSeoConfig {
  const storeName = branding.store_name.trim() || company
  const productName = product.name.trim() || 'Producto'
  const pageTitle = `${storeName} - ${productName}`
  const description = truncateDescription(productDescriptionText(product, storeName))
  const canonicalPath = `/${company}/producto/${product.id}`
  const url = absoluteUrl(canonicalPath)
  const image = resolveProductOgImageUrl(company, product, branding.logo)
  const availability = productAvailability(product)

  const jsonLd: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: productName,
    description,
    url,
    image: image ? [image] : undefined,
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
    title: pageTitle,
    description,
    canonicalPath,
    ogType: 'product',
    image,
    imageAlt: productName,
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
  const fromDescription = toPlainDescription(contact.description)
  const description =
    truncateDescription(fromDescription) ||
    truncateDescription(contact.tagline?.trim() || `Contacto de ${storeName}.`)

  const canonicalPath = `/${company}/contacto`
  const url = absoluteUrl(canonicalPath)
  const image = resolveStoreShareImage(contact.logo) ?? absoluteUrl('/og/home.jpg')

  return {
    title: storeName,
    description,
    canonicalPath,
    ogType: 'profile',
    image,
    imageAlt: storeName,
    siteName: storeName,
    locale: DEFAULT_LOCALE,
    robots: 'index, follow',
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'ContactPage',
      name: storeName,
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
