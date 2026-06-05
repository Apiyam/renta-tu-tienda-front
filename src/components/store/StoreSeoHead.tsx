import { usePageSeo } from '../../hooks/usePageSeo'
import type { PageSeoConfig } from '../../lib/seo'

/** Actualiza title, Open Graph, Twitter Card, canonical y JSON-LD. */
export function StoreSeoHead({ config }: { config: PageSeoConfig | null | undefined }) {
  usePageSeo(config)
  return null
}
