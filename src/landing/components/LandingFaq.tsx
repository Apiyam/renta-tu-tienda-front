import { faqs } from '../constants'

export function LandingFaq() {
  return (
    <section id="faq" className="bg-white py-16 md:py-20">
      <div className="mx-auto max-w-[680px] px-5 md:px-8">
        <h2 className="landing-display text-center text-[2rem] text-landing-ink md:text-[2.25rem]">
          Preguntas frecuentes
        </h2>

        <div className="mt-8 space-y-2">
          {faqs.map((item) => (
            <details
              key={item.q}
              className="group rounded-sm bg-landing-warm [&_summary::-webkit-details-marker]:hidden"
            >
              <summary className="cursor-pointer list-none px-4 py-4 font-semibold text-landing-ink">
                <span className="flex items-center justify-between gap-4">
                  {item.q}
                  <span className="text-landing-copper transition-transform group-open:rotate-45">+</span>
                </span>
              </summary>
              <div className="px-4 pb-4 leading-relaxed text-landing-sage">{item.a}</div>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}
