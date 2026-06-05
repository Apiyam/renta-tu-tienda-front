export interface BusinessTheme {
  primaryColor: string
  level1: string
  level2: string
  level3: string
  secondaryFontColor: string
  tertiaryFontColor: string
  strongColor: string
  priceColor: string
  cartButtonColor: string
  showWhatsAppNav: boolean
  pageBackgroundColor: string
}

export const DEFAULT_THEME: BusinessTheme = {
  primaryColor: '#6f4a2e',
  level1: '#5a3a24',
  level2: '#6f4a2e',
  level3: '#2f1e12',
  secondaryFontColor: '#f0e6d8',
  tertiaryFontColor: '#faf6f1',
  strongColor: '#8b5e3c',
  priceColor: '#6f4a2e',
  cartButtonColor: '#6f4a2e',
  showWhatsAppNav: false,
  pageBackgroundColor: '#ffffff',
}

import { parseStoreThemeConfig, type StoreThemeConfig } from './headerConfig'

export function parseBusinessConfig(raw: unknown): StoreThemeConfig {
  return parseStoreThemeConfig(raw)
}

/** Sincroniza la escala `primary-*` de Tailwind / Storefront UI con el color del negocio. */
function applyPrimaryScale(primary: string) {
  const root = document.documentElement
  const p = primary

  root.style.setProperty('--color-primary-50', `color-mix(in srgb, ${p} 10%, white)`)
  root.style.setProperty('--color-primary-100', `color-mix(in srgb, ${p} 18%, white)`)
  root.style.setProperty('--color-primary-200', `color-mix(in srgb, ${p} 28%, white)`)
  root.style.setProperty('--color-primary-300', `color-mix(in srgb, ${p} 45%, white)`)
  root.style.setProperty('--color-primary-400', `color-mix(in srgb, ${p} 65%, white)`)
  root.style.setProperty('--color-primary-500', p)
  root.style.setProperty('--color-primary-600', p)
  root.style.setProperty('--color-primary-700', `color-mix(in srgb, ${p} 88%, black)`)
  root.style.setProperty('--color-primary-800', `color-mix(in srgb, ${p} 75%, black)`)
  root.style.setProperty('--color-primary-900', `color-mix(in srgb, ${p} 60%, black)`)
}

export function applyStoreTheme(theme: BusinessTheme) {
  const root = document.documentElement
  root.style.setProperty('--store-primary', theme.primaryColor)
  root.style.setProperty('--store-level1', theme.level1)
  root.style.setProperty('--store-level2', theme.level2)
  root.style.setProperty('--store-level3', theme.level3)
  root.style.setProperty('--store-strong', theme.strongColor)
  root.style.setProperty('--store-price', theme.priceColor)
  root.style.setProperty('--store-cart-btn', theme.cartButtonColor)
  root.style.setProperty('--store-font-on-primary', theme.tertiaryFontColor)
  root.style.setProperty('--store-font-secondary', theme.secondaryFontColor)
  root.style.setProperty('--store-page-bg', theme.pageBackgroundColor)
  applyPrimaryScale(theme.primaryColor)
}

export function headerGradient(theme: BusinessTheme) {
  return `linear-gradient(145deg, ${theme.level3} 0%, ${theme.level1} 42%, ${theme.primaryColor} 100%)`
}

export type { StoreThemeConfig, HeaderConfig, HeaderSearchMode, HeaderFilterMode, LogoAlign } from './headerConfig'
export { buildHeaderStyle, normalizeHeaderConfig, resolveHeaderLayout } from './headerConfig'
