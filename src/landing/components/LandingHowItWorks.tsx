import { howItWorksSection, steps } from '../constants'
import { LandingImage } from './LandingImage'

export function LandingHowItWorks() {
  return (
    <section id="como-funciona" className="bg-landing-charcoal py-16 text-white md:py-24">
      <div className="mx-auto max-w-6xl px-5 md:px-10">
        <div className="mb-10 max-w-[560px] md:mb-14">
          <p className="text-sm font-semibold uppercase tracking-[0.12em] text-landing-copper-light">
            {howItWorksSection.eyebrow}
          </p>
          <h2 className="landing-display mt-3 whitespace-pre-line text-[2rem] leading-tight md:text-[2.5rem]">
            {howItWorksSection.title}
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-10 md:grid-cols-3 md:gap-6">
          {steps.map((item) => (
            <div key={item.step}>
              <div className="mb-5 aspect-[4/3] overflow-hidden rounded-sm border border-white/10">
                <LandingImage
                  src={item.photo}
                  alt={item.title}
                  className="block h-full w-full object-cover"
                />
              </div>
              <p className="landing-display text-[2.5rem] leading-none text-landing-copper-light/85">
                {item.step}
              </p>
              <h3 className="mt-3 text-lg font-semibold">{item.title}</h3>
              <p className="mt-2 leading-relaxed text-white/72">{item.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
