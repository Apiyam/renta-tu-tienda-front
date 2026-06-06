import type { ImgHTMLAttributes } from 'react'

type LandingImageProps = ImgHTMLAttributes<HTMLImageElement> & {
  src: string
  eager?: boolean
}

/** Imagen de la landing servida desde /public/landing */
export function LandingImage({ src, eager, alt = '', className, ...props }: LandingImageProps) {
  return (
    <img
      src={src}
      alt={alt}
      className={className}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      fetchPriority={eager ? 'high' : 'auto'}
      {...props}
    />
  )
}
