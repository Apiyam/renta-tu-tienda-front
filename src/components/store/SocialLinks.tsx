import type { ReactNode } from 'react'
import type { StoreSocialLinks } from '../../lib/contactTypes'
import { usePostHog } from '@posthog/react'

const SOCIAL_ITEMS: {
  key: keyof StoreSocialLinks
  label: string
  color: string
  icon: ReactNode
}[] = [
  {
    key: 'ig',
    label: 'Instagram',
    color: '#E4405F',
    icon: (
      <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current" aria-hidden>
        <path d="M12 2.163c3.204 0 3.584.012 4.85.07 1.366.062 2.633.334 3.608 1.308.974.975 1.246 2.242 1.308 3.608.058 1.266.07 1.646.07 4.85s-.012 3.584-.07 4.85c-.062 1.366-.334 2.633-1.308 3.608-.975.974-2.242 1.246-3.608 1.308-1.266.058-1.646.07-4.85.07s-3.584-.012-4.85-.07c-1.366-.062-2.633-.334-3.608-1.308-.974-.975-1.246-2.242-1.308-3.608C2.175 15.747 2.163 15.367 2.163 12s.012-3.584.07-4.85c.062-1.366.334-2.633 1.308-3.608.975-.974 2.242-1.246 3.608-1.308C8.416 2.175 8.796 2.163 12 2.163zm0 1.802c-3.17 0-3.554.012-4.804.068-1.063.048-1.64.227-2.023.378-.508.198-.87.435-1.252.817-.382.382-.62.744-.817 1.252-.151.383-.33.96-.378 2.023-.056 1.25-.068 1.634-.068 4.804s.012 3.554.068 4.804c.048 1.063.227 1.64.378 2.023.198.508.435.87.817 1.252.382.382.744.62 1.252.817.383.151.96.33 2.023.378 1.25.056 1.634.068 4.804.068s3.554-.012 4.804-.068c1.063-.048 1.64-.227 2.023-.378.508-.198.87-.435 1.252-.817.382-.382.62-.744.817-1.252.151-.383.33-.96.378-2.023.056-1.25.068-1.634.068-4.804s-.012-3.554-.068-4.804c-.048-1.063-.227-1.64-.378-2.023-.198-.508-.435-.87-.817-1.252-.382-.382-.744-.62-1.252-.817-.383-.151-.96-.33-2.023-.378-1.25-.056-1.634-.068-4.804-.068zM12 7.865a4.135 4.135 0 100 8.27 4.135 4.135 0 000-8.27zm0 6.802a2.667 2.667 0 110-5.334 2.667 2.667 0 010 5.334zm5.338-7.27a.967.967 0 11-1.934 0 .967.967 0 011.934 0z" />
      </svg>
    ),
  },
  {
    key: 'fb',
    label: 'Facebook',
    color: '#1877F2',
    icon: (
      <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current" aria-hidden>
        <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
      </svg>
    ),
  },
  {
    key: 'tt',
    label: 'TikTok',
    color: '#000000',
    icon: (
      <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current" aria-hidden>
        <path d="M19.59 6.69a4.83 4.83 0 01-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 01-2.88 2.5 2.89 2.89 0 01-2.89-2.89 2.89 2.89 0 012.89-2.89c.28 0 .54.04.79.1V9.01a6.27 6.27 0 00-.79-.05 6.34 6.34 0 00-6.34 6.34 6.34 6.34 0 006.34 6.34 6.34 6.34 0 006.34-6.34V8.69a8.18 8.18 0 004.77 1.52V6.76a4.85 4.85 0 01-1-.07z" />
      </svg>
    ),
  },
  {
    key: 'lk',
    label: 'LinkedIn',
    color: '#0A66C2',
    icon: (
      <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current" aria-hidden>
        <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 114.127 0 2.062 2.062 0 01-2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
      </svg>
    ),
  },
  {
    key: 'yt',
    label: 'YouTube',
    color: '#FF0000',
    icon: (
      <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current" aria-hidden>
        <path d="M23.498 6.186a3.016 3.016 0 00-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 00.502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 002.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 002.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
      </svg>
    ),
  },
  {
    key: 'other',
    label: 'Web',
    color: '#525252',
    icon: (
      <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current" aria-hidden>
        <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z" />
      </svg>
    ),
  },
]

function normalizeUrl(url: string) {
  const t = url.trim()
  if (!t) return ''
  if (t.startsWith('http://') || t.startsWith('https://')) return t
  return `https://${t}`
}

interface SocialLinksProps {
  socials: StoreSocialLinks
}

export function SocialLinks({ socials }: SocialLinksProps) {
  const active = SOCIAL_ITEMS.filter((item) => socials[item.key]?.trim())
  const posthog = usePostHog()

  if (active.length === 0) {
    return (
      <p className="typography-text-sm text-neutral-500">No hay redes sociales configuradas.</p>
    )
  }

  return (
    <div className="flex flex-wrap gap-3 justify-center sm:justify-start">
      {active.map(({ key, label, color, icon }) => {
        const href = normalizeUrl(socials[key])
        return (
          <a
            key={key}
            href={href}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center justify-center w-11 h-11 rounded-full text-white shadow-md hover:scale-105 active:scale-95 transition-transform"
            style={{ backgroundColor: color }}
            aria-label={label}
            title={label}
            onClick={() => posthog?.capture('contact_social_link_clicked', { platform: label })}
          >
            {icon}
          </a>
        )
      })}
    </div>
  )
}
