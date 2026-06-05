import { imageSrc } from '../../lib/format'

interface ProductImageProps {
  src: string | null | undefined
  logo?: string | null
  alt: string
  className?: string
  containerClassName?: string
  logoClassName?: string
}

export function ProductImage({
  src,
  logo,
  alt,
  className = 'w-full h-full object-cover',
  containerClassName = 'w-full h-full',
  logoClassName = 'w-[55%] h-[55%] object-contain opacity-45',
}: ProductImageProps) {
  const img = imageSrc(src)

  if (img) {
    return <img src={img} alt={alt} className={className} />
  }

  if (logo) {
    return (
      <div className={`flex items-center justify-center bg-neutral-100 ${containerClassName}`}>
        <img src={logo} alt="" className={logoClassName} aria-hidden />
      </div>
    )
  }

  return (
    <div className={`flex items-center justify-center bg-neutral-100 text-4xl ${containerClassName}`}>
      🛍️
    </div>
  )
}
