import type { BusinessTheme } from './theme'

export interface BusinessHour {
  day: string
  start: string
  end: string
  isOpen: boolean
}

export interface StoreLocation {
  id: number
  name: string
  street: string
  phone: string
  email: string
  website: string
}

export interface StoreSocialLinks {
  ig: string
  fb: string
  tt: string
  lk: string
  yt: string
  other: string
}

export interface StoreContactInfo {
  id: number
  store_name: string
  tagline: string | null
  description: string | null
  logo: string | null
  theme: BusinessTheme
  whatsapp: string | null
  contact_name: string | null
  email: string | null
  gallery_images: string[]
  hours: BusinessHour[]
  locations: StoreLocation[]
  socials: StoreSocialLinks
}
