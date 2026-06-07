import { plans, pricingSection } from '../constants'
import { getDashLoginUrl } from '../links'
import { IconCheckCircle } from './LandingIcons'
import { usePostHog } from '@posthog/react'

function formatMxn(value: number) {
  return `$${value.toLocaleString('es-MX')} MXN`
}

export function LandingPricing() {
  const dashLogin = getDashLoginUrl()
  const posthog = usePostHog()

  return (
    <section id="planes" className="bg-landing-warm py-16 md:py-24">
      <div className="mx-auto max-w-[1000px] px-5 md:px-10">
        <div className="mx-auto max-w-[520px] text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.1em] text-landing-copper">
            {pricingSection.eyebrow}
          </p>
          <h2 className="landing-display mt-3 whitespace-pre-line text-[2rem] text-landing-ink md:text-[2.5rem]">
            {pricingSection.title}
          </h2>
          <p className="mt-4 leading-relaxed text-landing-sage">{pricingSection.subtitle}</p>
        </div>

        <div className="mt-10 grid grid-cols-1 justify-center gap-6 md:grid-cols-2">
          {plans.map((plan) => (
            <article
              key={plan.id}
              className={`relative flex h-full flex-col rounded-sm border p-7 ${
                plan.highlight
                  ? 'border-landing-ink bg-landing-ink text-white shadow-[0_24px_48px_rgba(10,10,11,0.12)]'
                  : 'border-landing-linen bg-white text-landing-ink'
              }`}
            >
              {plan.highlight && 'badge' in plan ? (
                <span className="absolute right-4 top-4 rounded-sm bg-landing-copper px-2 py-0.5 text-xs font-semibold text-white">
                  {plan.badge}
                </span>
              ) : null}

              <h3 className="text-lg font-semibold">{plan.name}</h3>

              <div className="mt-4 flex items-baseline gap-2">
                <span className="landing-display text-[2.75rem] leading-none">
                  {formatMxn(plan.price)}
                </span>
                <span className={plan.highlight ? 'text-white/65' : 'text-landing-sage'}>
                  / {plan.period}
                </span>
              </div>

              {'savings' in plan && plan.savings ? (
                <p className="mt-2 text-sm font-semibold text-landing-copper">{plan.savings}</p>
              ) : null}

              <ul className="mt-6 flex-1 space-y-3">
                {plan.perks.map((perk) => (
                  <li key={perk} className="flex items-start gap-3">
                    <IconCheckCircle
                      className={`mt-0.5 h-5 w-5 shrink-0 ${
                        plan.highlight ? 'text-landing-copper-light' : 'text-landing-copper'
                      }`}
                    />
                    <span>{perk}</span>
                  </li>
                ))}
              </ul>

              <a
                href={dashLogin}
                className={`mt-6 block rounded-sm py-3 text-center text-base font-semibold text-white no-underline transition-colors ${
                  plan.highlight
                    ? 'bg-landing-copper hover:bg-landing-copper-dark'
                    : 'bg-landing-ink hover:bg-landing-charcoal'
                }`}
                onClick={() =>
                  posthog?.capture('landing_pricing_plan_clicked', {
                    plan_id: plan.id,
                    plan_name: plan.name,
                    plan_price: plan.price,
                  })
                }
              >
                Elegir {plan.name.toLowerCase()}
              </a>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
