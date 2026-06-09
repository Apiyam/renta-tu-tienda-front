import {
  ALL_CATEGORY_SLUG,
  resolveCategoryIdFromSlug,
  resolveCategorySeoLabel,
  resolveSubcategoryIdFromSlug,
} from './catalogSlugs'
import { FEATURED_CATEGORY_ID, isRealCategoryId } from './catalogFilters'
import type { Category, Subcategory } from './types'

export type StoreShareKind = 'store' | 'category' | 'product' | 'contact'

export interface StoreSharePayload {
  url: string
  title: string
  text: string
  kind: StoreShareKind
}

function normalizePathname(pathname: string): string {
  const path = pathname.split('?')[0]?.split('#')[0] ?? '/'
  return path.startsWith('/') ? path : `/${path}`
}

function absoluteShareUrl(pathname: string): string {
  const path = normalizePathname(pathname)
  if (typeof window !== 'undefined') {
    return `${window.location.origin}${path}`
  }
  return path
}

export function resolveCategoryLabelFromPath(
  pathname: string,
  companySlug: string,
  categories: Category[],
  subcategories: Subcategory[],
): string | null {
  const path = normalizePathname(pathname)
  const prefix = `/${companySlug}/categoria/`
  if (!path.startsWith(prefix)) return null

  const rest = path.slice(prefix.length).replace(/\/+$/, '')
  if (!rest) return null

  const [categorySlug, subcategorySlug] = rest.split('/')
  if (!categorySlug) return null
  if (categorySlug === ALL_CATEGORY_SLUG) return 'Todos los productos'

  const categoryId = resolveCategoryIdFromSlug(categorySlug, categories)
  if (categoryId === undefined) return null

  let subcategoryId: number | null = null
  if (subcategorySlug && categoryId !== null && categoryId !== FEATURED_CATEGORY_ID) {
    const siblings = subcategories.filter((s) => s.category_id === categoryId)
    const resolved = resolveSubcategoryIdFromSlug(subcategorySlug, siblings)
    if (resolved === undefined) return null
    subcategoryId = resolved
  }

  return resolveCategorySeoLabel(categoryId, subcategoryId, categories, subcategories)
}

export function buildStoreSharePayload(params: {
  storeName: string
  companySlug: string
  pathname: string
  categories?: Category[]
  subcategories?: Subcategory[]
  productName?: string | null
}): StoreSharePayload {
  const storeName = params.storeName.trim() || 'mi tienda'
  const path = normalizePathname(params.pathname)
  const base = `/${params.companySlug}`

  if (path.includes('/producto/')) {
    const url = absoluteShareUrl(path)
    const productName = params.productName?.trim() || 'Producto'
    const title = `${storeName} - ${productName}`
    const text = `Mira "${productName}" en ${storeName}: ${url}`
    return { url, title, text, kind: 'product' }
  }

  if (path.includes('/categoria/')) {
    const url = absoluteShareUrl(path)
    const label =
      resolveCategoryLabelFromPath(
        path,
        params.companySlug,
        params.categories ?? [],
        params.subcategories ?? [],
      ) ?? 'Catálogo'
    const title = `${storeName} - ${label}`
    const text = `Mira ${label} en ${storeName}: ${url}`
    return { url, title, text, kind: 'category' }
  }

  if (path.endsWith('/contacto')) {
    const url = absoluteShareUrl(path)
    const title = storeName
    const text = `Contacto de ${storeName}: ${url}`
    return { url, title, text, kind: 'contact' }
  }

  if (path.includes('/carrito')) {
    const url = absoluteShareUrl(base)
    const title = storeName
    const text = `¡Compra aquí! Mira el catálogo de ${storeName}: ${url}`
    return { url, title, text, kind: 'store' }
  }

  const url = absoluteShareUrl(path.startsWith(base) ? path : base)
  const title = storeName
  const text = `¡Compra aquí! Mira el catálogo de ${storeName}: ${url}`
  return { url, title, text, kind: 'store' }
}

/** @deprecated Usa buildStoreSharePayload */
export function buildStoreShareMessage(storeName: string, url: string): string {
  const name = storeName.trim() || 'mi tienda'
  return `¡Compra aquí! Mira el catálogo de ${name} aquí: ${url}`
}

export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text)
      return true
    }
  } catch {
    /* fallback below */
  }

  try {
    const textarea = document.createElement('textarea')
    textarea.value = text
    textarea.setAttribute('readonly', '')
    textarea.style.position = 'fixed'
    textarea.style.left = '-9999px'
    document.body.appendChild(textarea)
    textarea.select()
    const ok = document.execCommand('copy')
    document.body.removeChild(textarea)
    return ok
  } catch {
    return false
  }
}

export async function shareOrCopyUrl(options: {
  url: string
  title: string
  text: string
}): Promise<'shared' | 'copied' | 'cancelled' | 'failed'> {
  const shareData: ShareData = {
    title: options.title,
    text: options.text,
    url: options.url,
  }

  if (typeof navigator.share === 'function') {
    try {
      if (!navigator.canShare || navigator.canShare(shareData)) {
        await navigator.share(shareData)
        return 'shared'
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        return 'cancelled'
      }
    }
  }

  const copied = await copyToClipboard(options.text.trim())
  return copied ? 'copied' : 'failed'
}
