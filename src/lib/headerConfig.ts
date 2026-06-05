import type { BusinessTheme } from './theme'
import { DEFAULT_THEME } from './theme'

export type HeaderType = 'gradient' | 'solid' | 'image'

export type HeaderSearchMode = 'hidden' | 'inline' | 'icon' | 'below'
export type HeaderFilterMode = 'hidden' | 'bar' | 'floating'
export type LogoAlign = 'left' | 'center' | 'right'

export interface GradientStop {
  color: string
  position: number
}

export interface HeaderConfig {
  type: HeaderType
  gradientAngle?: number
  gradientSaturation?: number
  gradientStops?: GradientStop[]
  solidColor?: string
  imageUrl?: string
  imagePositionX?: number
  imagePositionY?: number
  imageScale?: number
  imageOverlay?: string
  imageOverlayOpacity?: number
  layoutHeight?: number
  searchMode?: HeaderSearchMode
  filterMode?: HeaderFilterMode
  logoSize?: number
  logoAlign?: LogoAlign
  showTitle?: boolean
  showTagline?: boolean
}

export interface StoreThemeConfig extends BusinessTheme {
  header?: HeaderConfig
}

const DEFAULT_HEADER: HeaderConfig = {
  type: 'gradient',
  gradientAngle: 145,
  gradientSaturation: 100,
  gradientStops: [
    { color: '#2f1e12', position: 0 },
    { color: '#5a3a24', position: 42 },
    { color: '#6f4a2e', position: 100 },
  ],
  solidColor: '#6f4a2e',
  imageUrl: '',
  imagePositionX: 50,
  imagePositionY: 50,
  imageScale: 100,
  imageOverlay: '#000000',
  imageOverlayOpacity: 35,
  layoutHeight: 0,
  searchMode: 'inline',
  filterMode: 'bar',
  logoSize: 56,
  logoAlign: 'left',
  showTitle: true,
  showTagline: true,
}

export const LOGO_SIZE_MIN = 32
export const LOGO_SIZE_MAX = 96

export function resolveHeaderLayout(header?: Partial<HeaderConfig> | null) {
  const h = { ...DEFAULT_HEADER, ...header }
  return {
    layoutHeight: h.layoutHeight ?? 0,
    searchMode: (h.searchMode ?? 'inline') as HeaderSearchMode,
    filterMode: (h.filterMode ?? 'bar') as HeaderFilterMode,
    logoSize: Math.min(LOGO_SIZE_MAX, Math.max(LOGO_SIZE_MIN, h.logoSize ?? 56)),
    logoAlign: (h.logoAlign ?? 'left') as LogoAlign,
    showTitle: h.showTitle !== false,
    showTagline: h.showTagline !== false,
  }
}

function legacyStops(theme: BusinessTheme): GradientStop[] {
  return [
    { color: theme.level3, position: 0 },
    { color: theme.level1, position: 42 },
    { color: theme.primaryColor, position: 100 },
  ]
}

function hexToRgb(hex: string) {
  const raw = hex.replace('#', '')
  const n = parseInt(raw.length === 3 ? raw.split('').map((c) => c + c).join('') : raw, 16)
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 }
}

function rgbToHex(r: number, g: number, b: number) {
  return `#${[r, g, b].map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('')}`
}

function adjustSaturation(hex: string, saturationPercent: number) {
  const { r, g, b } = hexToRgb(hex)
  const rn = r / 255
  const gn = g / 255
  const bn = b / 255
  const max = Math.max(rn, gn, bn)
  const min = Math.min(rn, gn, bn)
  let h = 0
  let s = 0
  const l = (max + min) / 2

  if (max !== min) {
    const d = max - min
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
    switch (max) {
      case rn:
        h = (gn - bn) / d + (gn < bn ? 6 : 0)
        break
      case gn:
        h = (bn - rn) / d + 2
        break
      default:
        h = (rn - gn) / d + 4
    }
    h /= 6
  }

  const factor = saturationPercent / 100
  const newS = Math.max(0, Math.min(1, s * factor))
  if (newS === 0) {
    const gray = Math.round(l * 255)
    return rgbToHex(gray, gray, gray)
  }

  const hue2rgb = (p: number, q: number, t: number) => {
    let tt = t
    if (tt < 0) tt += 1
    if (tt > 1) tt -= 1
    if (tt < 1 / 6) return p + (q - p) * 6 * tt
    if (tt < 1 / 2) return q
    if (tt < 2 / 3) return p + (q - p) * (2 / 3 - tt) * 6
    return p
  }

  const q = l < 0.5 ? l * (1 + newS) : l + newS - l * newS
  const p = 2 * l - q
  return rgbToHex(
    hue2rgb(p, q, h + 1 / 3) * 255,
    hue2rgb(p, q, h) * 255,
    hue2rgb(p, q, h - 1 / 3) * 255,
  )
}

function hexToRgba(hex: string, alpha: number) {
  const { r, g, b } = hexToRgb(hex)
  return `rgba(${r}, ${g}, ${b}, ${alpha})`
}

export function normalizeHeaderConfig(theme: BusinessTheme, header?: HeaderConfig): HeaderConfig {
  if (header?.type) {
    return {
      ...DEFAULT_HEADER,
      ...header,
      gradientStops: header.gradientStops?.length ? header.gradientStops : legacyStops(theme),
    }
  }
  return { ...DEFAULT_HEADER, type: 'gradient', gradientStops: legacyStops(theme), solidColor: theme.primaryColor }
}

function buildGradientCss(header: HeaderConfig): string {
  const stops = (header.gradientStops ?? DEFAULT_HEADER.gradientStops!)
    .slice()
    .sort((a, b) => a.position - b.position)
    .map((stop) => {
      const color = adjustSaturation(stop.color, header.gradientSaturation ?? 100)
      return `${color} ${stop.position}%`
    })
  return `linear-gradient(${header.gradientAngle ?? 145}deg, ${stops.join(', ')})`
}

export type HeaderStyle = {
  background?: string
  backgroundImage?: string
  backgroundSize?: string
  backgroundPosition?: string
  backgroundRepeat?: string
  backgroundColor?: string
}

export function buildHeaderStyle(theme: BusinessTheme, header?: HeaderConfig): HeaderStyle {
  const h = normalizeHeaderConfig(theme, header)

  if (h.type === 'solid') {
    return { background: h.solidColor ?? theme.primaryColor }
  }

  if (h.type === 'image' && h.imageUrl) {
    const scale = h.imageScale ?? 100
    const opacity = (h.imageOverlayOpacity ?? 35) / 100
    const overlay = h.imageOverlay ?? '#000000'
    const posX = h.imagePositionX ?? 50
    const posY = h.imagePositionY ?? 50
    const imageSize = scale < 100 ? `${scale}% auto` : `${scale}%`
    return {
      backgroundImage: `linear-gradient(${hexToRgba(overlay, opacity)}, ${hexToRgba(overlay, opacity)}), url(${h.imageUrl})`,
      backgroundSize: `cover, ${imageSize}`,
      backgroundPosition: `center, ${posX}% ${posY}%`,
      backgroundRepeat: 'no-repeat, no-repeat',
      backgroundColor: '#1a1a1a',
    }
  }

  return { background: buildGradientCss(h) }
}

export function parseStoreThemeConfig(raw: unknown): StoreThemeConfig {
  const theme = { ...DEFAULT_THEME }
  if (!raw || typeof raw !== 'object') return theme
  const c = raw as Record<string, unknown>
  const primary = String(c.primaryColor || DEFAULT_THEME.primaryColor)
  const base: StoreThemeConfig = {
    primaryColor: primary,
    level1: String(c.level1 || DEFAULT_THEME.level1),
    level2: String(c.level2 || DEFAULT_THEME.level2),
    level3: String(c.level3 || DEFAULT_THEME.level3),
    secondaryFontColor: String(c.secondaryFontColor || DEFAULT_THEME.secondaryFontColor),
    tertiaryFontColor: String(c.tertiaryFontColor || DEFAULT_THEME.tertiaryFontColor),
    strongColor: String(c.strongColor || DEFAULT_THEME.strongColor),
    priceColor: String(c.priceColor || primary),
    cartButtonColor: String(c.cartButtonColor || primary),
    showWhatsAppNav: c.showWhatsAppNav === true,
    pageBackgroundColor: String(c.pageBackgroundColor || '#ffffff'),
  }
  if (c.header && typeof c.header === 'object') {
    base.header = c.header as HeaderConfig
  }
  return base
}
