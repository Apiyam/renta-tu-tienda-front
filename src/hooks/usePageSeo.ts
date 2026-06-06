import { useEffect } from 'react'
import { absoluteUrl, type PageSeoConfig } from '../lib/seo'

const MANAGED = 'data-store-seo'

function upsertMeta(name: string, content: string, attr: 'name' | 'property' = 'name') {
  let el = document.head.querySelector<HTMLMetaElement>(
    `meta[${attr}="${name}"][${MANAGED}]`,
  )
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute(attr, name)
    el.setAttribute(MANAGED, '')
    document.head.appendChild(el)
  }
  el.content = content
}

function upsertLink(rel: string, href: string) {
  let el = document.head.querySelector<HTMLLinkElement>(`link[rel="${rel}"][${MANAGED}]`)
  if (!el) {
    el = document.createElement('link')
    el.rel = rel
    el.setAttribute(MANAGED, '')
    document.head.appendChild(el)
  }
  el.href = href
}

function upsertJsonLd(data: Record<string, unknown> | Record<string, unknown>[]) {
  document.head.querySelectorAll(`script[type="application/ld+json"][${MANAGED}]`).forEach((n) => n.remove())

  const payload = Array.isArray(data) ? data : [data]
  for (const item of payload) {
    const script = document.createElement('script')
    script.type = 'application/ld+json'
    script.setAttribute(MANAGED, '')
    script.textContent = JSON.stringify(item)
    document.head.appendChild(script)
  }
}

function clearManagedSeo() {
  document.head.querySelectorAll(`[${MANAGED}]`).forEach((node) => node.remove())
}

function applyPageSeo(config: PageSeoConfig) {
  const url = absoluteUrl(config.canonicalPath)
  const siteName = config.siteName || 'Tiendita'
  const locale = config.locale || 'es_MX'

  document.title = config.title

  upsertMeta('description', config.description)
  upsertMeta('robots', config.robots || 'index, follow')

  upsertMeta('og:title', config.title, 'property')
  upsertMeta('og:description', config.description, 'property')
  upsertMeta('og:url', url, 'property')
  upsertMeta('og:type', config.ogType || 'website', 'property')
  upsertMeta('og:site_name', siteName, 'property')
  upsertMeta('og:locale', locale, 'property')

  upsertMeta('twitter:card', config.image ? 'summary_large_image' : 'summary')
  upsertMeta('twitter:title', config.title)
  upsertMeta('twitter:description', config.description)

  upsertLink('canonical', url)

  if (config.image) {
    upsertMeta('og:image', config.image, 'property')
    upsertMeta('og:image:alt', config.imageAlt || config.title, 'property')
    upsertMeta('og:image:secure_url', config.image, 'property')
    upsertMeta('og:image:width', '1200', 'property')
    upsertMeta('og:image:height', '630', 'property')
    upsertMeta('og:image:type', 'image/jpeg', 'property')
    upsertMeta('twitter:image', config.image)
    upsertMeta('twitter:image:alt', config.imageAlt || config.title)
  } else {
    document.head.querySelectorAll(`meta[property="og:image"][${MANAGED}]`).forEach((n) => n.remove())
    document.head.querySelectorAll(`meta[property="og:image:alt"][${MANAGED}]`).forEach((n) => n.remove())
    document.head.querySelectorAll(`meta[property="og:image:secure_url"][${MANAGED}]`).forEach((n) => n.remove())
    document.head.querySelectorAll(`meta[property="og:image:width"][${MANAGED}]`).forEach((n) => n.remove())
    document.head.querySelectorAll(`meta[property="og:image:height"][${MANAGED}]`).forEach((n) => n.remove())
    document.head.querySelectorAll(`meta[property="og:image:type"][${MANAGED}]`).forEach((n) => n.remove())
    document.head.querySelectorAll(`meta[name="twitter:image"][${MANAGED}]`).forEach((n) => n.remove())
  }

  if (config.ogType === 'product' && config.productPrice != null && config.productCurrency) {
    upsertMeta('product:price:amount', String(config.productPrice), 'property')
    upsertMeta('product:price:currency', config.productCurrency, 'property')
    if (config.productAvailability) {
      upsertMeta('product:availability', config.productAvailability, 'property')
    }
  } else {
    document.head.querySelectorAll(`meta[property^="product:"][${MANAGED}]`).forEach((n) => n.remove())
  }

  if (config.jsonLd) {
    upsertJsonLd(config.jsonLd)
  } else {
    document.head.querySelectorAll(`script[type="application/ld+json"][${MANAGED}]`).forEach((n) => n.remove())
  }
}

export function usePageSeo(config: PageSeoConfig | null | undefined) {
  const configKey = config
    ? [
        config.title,
        config.description,
        config.canonicalPath,
        config.ogType,
        config.image,
        config.productPrice,
        config.productAvailability,
        config.imageAlt,
      ].join('|')
    : ''

  useEffect(() => {
    if (!config) return

    applyPageSeo(config)

    return () => {
      clearManagedSeo()
    }
  }, [config, configKey])
}
