import { hero, landingPhotos } from '../constants'
import { getDashLoginUrl } from '../links'
import { IconArrowForward } from './LandingIcons'
import { LandingImage } from './LandingImage'
import { usePostHog } from '@posthog/react'

export function LandingHero() {
  const dashLogin = getDashLoginUrl()
  const posthog = usePostHog()

  return (
    <section id="inicio" className="relative min-h-[92vh] overflow-hidden bg-landing-ink md:min-h-[min(100vh,920px)]">
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat landing-hero-bg"
        style={{ backgroundImage: `url(${landingPhotos.hero})` }}
        aria-hidden
      />

      <div className="relative z-[1] mx-auto grid min-h-[92vh] max-w-7xl grid-cols-1 items-end gap-8 px-5 pb-10 pt-24 md:min-h-[min(100vh,920px)] md:px-10 md:pb-14 md:pt-28 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12">
        <div className="pb-4 md:pb-16">
          <p className="text-sm font-semibold uppercase tracking-[0.14em] text-landing-copper-light">
            {hero.eyebrow}
          </p>

          <h1 className="landing-display mt-4 max-w-[640px] whitespace-pre-line text-[2.65rem] leading-[1.05] text-white sm:text-[3.25rem] md:text-[4rem]">
            {hero.title}
          </h1>

          <p className="mt-6 max-w-[480px] text-lg leading-relaxed text-white/78">
            {hero.subtitle}
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <a
              href={dashLogin}
              className="inline-flex items-center gap-2 rounded-sm bg-landing-copper px-6 py-3 text-base font-semibold text-white no-underline transition-colors hover:bg-landing-copper-dark"
              onClick={() => posthog?.capture('landing_cta_clicked', { location: 'hero' })}
            >
              {hero.cta}
              <IconArrowForward className="h-5 w-5" />
            </a>
            <a
              href="#planes"
              className="inline-flex items-center rounded-sm border border-white/35 px-6 py-3 text-base font-medium text-white no-underline transition-colors hover:bg-white/8"
            >
              {hero.ctaSecondary}
            </a>
          </div>
        </div>

        <div className="relative hidden w-full max-w-[380px] justify-self-end pb-16 lg:block">
          <div className="rotate-[2deg] overflow-hidden rounded-sm border border-white/12 shadow-[0_32px_64px_rgba(0,0,0,0.45)]">
            <LandingImage
              src={landingPhotos.heroAccent}
              alt="Taquería o negocio de comida local"
              eager
              className="block aspect-[4/5] w-full object-cover"
            />
          </div>
          <p className="absolute -left-6 bottom-6 max-w-[200px] bg-landing-warm px-4 py-2 text-xs font-semibold leading-snug text-landing-ink">
            {hero.accentCaption}
          </p>
        </div>
      </div>
    </section>
  )
}
