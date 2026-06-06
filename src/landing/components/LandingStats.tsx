import { stats } from '../constants'

export function LandingStats() {
  return (
    <section className="border-b border-landing-linen bg-white">
      <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-8 px-5 py-8 sm:grid-cols-3 sm:gap-0 md:px-10 md:py-10">
        {stats.map((item, i) => (
          <div
            key={item.label}
            className={`px-4 text-center ${i > 0 ? 'sm:border-l sm:border-landing-linen' : ''}`}
          >
            <p className="landing-display text-[2.25rem] leading-none text-landing-ink md:text-[2.75rem]">
              {item.value}
            </p>
            <p className="mt-2 text-sm font-medium text-landing-sage">{item.label}</p>
          </div>
        ))}
      </div>
    </section>
  )
}
