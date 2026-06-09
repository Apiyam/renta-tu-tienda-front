import type { Metadata } from 'next'
import type { PageSeoConfig } from './seo'
import { absoluteUrl } from './seo'

function normalizeCanonicalPath(path: string): string {
  return path.startsWith('/') ? path : `/${path}`
}

export function pageSeoToMetadata(config: PageSeoConfig): Metadata {
  const canonicalPath = normalizeCanonicalPath(config.canonicalPath)
  const url = absoluteUrl(canonicalPath)
  const imageUrl = config.image?.trim() || undefined

  const metadata: Metadata = {
    title: config.title,
    description: config.description,
    alternates: { canonical: url },
    robots: config.robots,
    openGraph: {
      title: config.title,
      description: config.description,
      url,
      siteName: config.siteName ?? config.title,
      locale: config.locale ?? 'es_MX',
      type: config.ogType === 'profile' ? 'profile' : 'website',
      images: imageUrl
        ? [
            {
              url: imageUrl,
              width: 1200,
              height: 630,
              alt: config.imageAlt ?? config.title,
            },
          ]
        : undefined,
    },
    twitter: {
      card: 'summary_large_image',
      title: config.title,
      description: config.description,
      images: imageUrl ? [imageUrl] : undefined,
    },
  }

  if (config.ogType === 'product') {
    metadata.openGraph = {
      ...metadata.openGraph,
      type: 'website',
    }
    if (config.productPrice != null) {
      metadata.other = {
        'og:type': 'product',
        'product:price:amount': String(config.productPrice),
        'product:price:currency': config.productCurrency ?? 'MXN',
        ...(config.productAvailability
          ? { 'product:availability': config.productAvailability }
          : {}),
      }
    }
  }

  return metadata
}
