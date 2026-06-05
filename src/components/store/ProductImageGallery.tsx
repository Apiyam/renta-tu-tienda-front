import { useState } from 'react'
import { imageSrc } from '../../lib/format'
import { ProductImage } from './ProductImage'
import { ProductImageLightbox } from './ProductImageLightbox'

interface ProductImageGalleryProps {
  images: string[]
  logo?: string | null
  alt: string
}

export function ProductImageGallery({ images, logo, alt }: ProductImageGalleryProps) {
  const resolved = images.map((img) => imageSrc(img)).filter(Boolean) as string[]
  const [activeIndex, setActiveIndex] = useState(0)
  const [lightboxOpen, setLightboxOpen] = useState(false)

  if (resolved.length === 0) {
    return (
      <section className="aspect-square bg-neutral-100 overflow-hidden">
        <ProductImage src={null} logo={logo} alt={alt} logoClassName="w-[50%] h-[50%] object-contain opacity-45" />
      </section>
    )
  }

  const safeIndex = Math.min(activeIndex, resolved.length - 1)
  const hasMultiple = resolved.length > 1

  function goPrev() {
    setActiveIndex((i) => (i <= 0 ? resolved.length - 1 : i - 1))
  }

  function goNext() {
    setActiveIndex((i) => (i >= resolved.length - 1 ? 0 : i + 1))
  }

  return (
    <section className="bg-neutral-100">
      <div className="relative aspect-square overflow-hidden">
        <button
          type="button"
          className="w-full h-full block cursor-zoom-in focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--store-primary)] focus-visible:ring-inset"
          aria-label="Ampliar imagen"
          onClick={() => setLightboxOpen(true)}
        >
          <img
            src={resolved[safeIndex]}
            alt={`${alt} - imagen ${safeIndex + 1}`}
            className="w-full h-full object-cover pointer-events-none"
          />
        </button>
        <span className="absolute bottom-2 left-2 text-xs font-medium px-2 py-1 rounded-full bg-black/55 text-white pointer-events-none">
          Toca para ampliar
        </span>
        {hasMultiple ? (
          <>
            <button
              type="button"
              aria-label="Imagen anterior"
              className="absolute left-2 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/90 shadow text-neutral-800 text-lg leading-none z-[1]"
              onClick={(e) => {
                e.stopPropagation()
                goPrev()
              }}
            >
              ‹
            </button>
            <button
              type="button"
              aria-label="Imagen siguiente"
              className="absolute right-2 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/90 shadow text-neutral-800 text-lg leading-none z-[1]"
              onClick={(e) => {
                e.stopPropagation()
                goNext()
              }}
            >
              ›
            </button>
            <span className="absolute bottom-2 right-2 text-xs font-medium px-2 py-1 rounded-full bg-black/55 text-white pointer-events-none">
              {safeIndex + 1} / {resolved.length}
            </span>
          </>
        ) : null}
      </div>
      {hasMultiple ? (
        <div className="flex gap-2 p-3 overflow-x-auto scrollbar-hide bg-white border-t border-neutral-100">
          {resolved.map((src, index) => (
            <button
              key={src + index}
              type="button"
              aria-label={`Ver imagen ${index + 1}`}
              className={`shrink-0 w-16 h-16 rounded-xl overflow-hidden border-2 transition-colors ${
                index === safeIndex ? 'border-[var(--store-primary)]' : 'border-transparent opacity-70'
              }`}
              onClick={() => setActiveIndex(index)}
            >
              <img src={src} alt="" className="w-full h-full object-cover" />
            </button>
          ))}
        </div>
      ) : null}

      <ProductImageLightbox
        images={resolved}
        initialIndex={safeIndex}
        alt={alt}
        open={lightboxOpen}
        onClose={() => setLightboxOpen(false)}
      />
    </section>
  )
}
