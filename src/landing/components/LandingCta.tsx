import { BRAND_NAME, ctaSection, landingPhotos } from '../constants'
import { getDashLoginUrl } from '../links'
import { IconArrowForward } from './LandingIcons'
import { usePostHog } from '@posthog/react'

export function LandingCta() {
  const dashLogin = getDashLoginUrl()
  const posthog = usePostHog()

  return (
    <section className="relative overflow-hidden py-20 md:py-28">
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: `url(${landingPhotos.cta})` }}
        aria-hidden
      />
      <div className="absolute inset-0 bg-landing-ink/78" aria-hidden />

      <div className="relative z-[1] mx-auto max-w-[640px] px-5 text-center text-white md:px-8">
        <h2 className="landing-display whitespace-pre-line text-[2rem] leading-tight md:text-[2.75rem]">
          {ctaSection.title}
        </h2>
        <p className="mt-4 text-lg leading-relaxed text-white/85">
          {ctaSection.subtitle.replace('{brand}', BRAND_NAME)}
        </p>
        <a
          href={dashLogin}
          className="mt-8 inline-flex items-center gap-2 rounded-sm bg-landing-copper px-8 py-3 text-base font-semibold text-white no-underline transition-colors hover:bg-landing-copper-dark"
          onClick={() => posthog?.capture('landing_cta_section_clicked', { location: 'cta_section' })}
        >
          {ctaSection.button}
          <IconArrowForward className="h-5 w-5" />
        </a>
      </div>
    </section>
  )
}
