import { useEffect, useMemo } from 'react'
import { StoreSeoHead } from '../components/store/StoreSeoHead'
import { buildHomeSeo } from '../lib/seo'
import { LandingNavbar } from '../landing/components/LandingNavbar'
import { LandingHero } from '../landing/components/LandingHero'
import { LandingStats } from '../landing/components/LandingStats'
import { LandingEditorial } from '../landing/components/LandingEditorial'
import { LandingHowItWorks } from '../landing/components/LandingHowItWorks'
import { LandingPricing } from '../landing/components/LandingPricing'
import { LandingFaq } from '../landing/components/LandingFaq'
import { LandingCta } from '../landing/components/LandingCta'
import { LandingFooter } from '../landing/components/LandingFooter'
import { landingPhotos } from '../landing/constants'

export function LandingPage() {
  const seoConfig = useMemo(
    () => ({
      ...buildHomeSeo(),
    }),
    [],
  )

  useEffect(() => {
    const preload = document.createElement('link')
    preload.rel = 'preload'
    preload.as = 'image'
    preload.href = landingPhotos.hero
    document.head.appendChild(preload)
    return () => preload.remove()
  }, [])

  return (
    <div className="landing-page min-h-dvh bg-landing-warm text-landing-ink">
      <StoreSeoHead config={seoConfig} />
      <LandingNavbar />
      <main>
        <LandingHero />
        <LandingStats />
        <LandingEditorial />
        <LandingHowItWorks />
        <LandingPricing />
        <LandingFaq />
        <LandingCta />
      </main>
      <LandingFooter />
    </div>
  )
}
