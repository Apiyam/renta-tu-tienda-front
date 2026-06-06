import { editorialSection, editorialStories, pillars } from '../constants'
import { IconCheck } from './LandingIcons'
import { LandingImage } from './LandingImage'

export function LandingEditorial() {
  return (
    <section id="beneficios" className="bg-landing-warm py-16 md:py-24">
      <div className="mx-auto max-w-6xl px-5 md:px-10">
        <div className="mb-12 max-w-[720px] md:mb-16">
          <p className="text-sm font-semibold uppercase tracking-[0.12em] text-landing-copper">
            {editorialSection.eyebrow}
          </p>
          <h2 className="landing-display mt-3 whitespace-pre-line text-[2rem] leading-tight text-landing-ink md:text-[2.75rem]">
            {editorialSection.title}
          </h2>
          <p className="mt-4 max-w-[560px] text-lg leading-relaxed text-landing-sage">
            {editorialSection.intro}
          </p>
        </div>

        <div className="mb-12 flex flex-wrap gap-2">
          {pillars.map((text) => (
            <span
              key={text}
              className="inline-flex items-center gap-2 rounded-full border border-landing-linen bg-white px-4 py-2 text-sm font-medium text-landing-ink"
            >
              <IconCheck className="h-[18px] w-[18px] text-landing-copper" />
              {text}
            </span>
          ))}
        </div>

        <div className="flex flex-col gap-16 md:gap-24">
          {editorialStories.map((story, index) => {
            const imageFirst = story.align === 'left'
            return (
              <div
                key={story.id}
                className={`grid grid-cols-1 items-center gap-6 md:grid-cols-2 md:gap-10 ${
                  imageFirst ? '' : 'md:[direction:rtl] md:[&>*]:[direction:ltr]'
                }`}
              >
                <div className="relative aspect-[5/4] overflow-hidden rounded-sm bg-landing-charcoal md:aspect-[6/5]">
                  <LandingImage
                    src={story.photo}
                    alt={story.photoAlt}
                    className={`block h-full w-full object-cover ${index === 1 ? 'contrast-[1.02]' : ''}`}
                  />
                  <div
                    className="absolute inset-x-0 bottom-0 h-[35%] bg-gradient-to-t from-landing-ink/50 to-transparent"
                    aria-hidden
                  />
                </div>

                <div className={`py-0 md:py-4 ${imageFirst ? 'md:pl-6' : 'md:pr-6'}`}>
                  <p className="text-sm font-semibold uppercase tracking-[0.1em] text-landing-copper">
                    {story.kicker}
                  </p>
                  <h3 className="landing-display mt-3 text-[1.65rem] leading-tight text-landing-ink md:text-[2rem]">
                    {story.title}
                  </h3>
                  <p className="mt-4 max-w-[440px] leading-relaxed text-landing-sage">
                    {story.body}
                  </p>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
