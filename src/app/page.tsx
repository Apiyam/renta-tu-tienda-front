import { SeoJsonLd } from '@/components/SeoJsonLd'
import { buildHomeSeo } from '@/lib/seo'
import { getHomeMetadata } from '@/lib/store-data-server'
import { LandingPage } from '@/views/LandingPage'

export const metadata = getHomeMetadata()

export default function HomePage() {
  return (
    <>
      <SeoJsonLd data={buildHomeSeo().jsonLd} />
      <LandingPage />
    </>
  )
}
