interface FeaturedCategoryBadgeProps {
  active?: boolean
  className?: string
}

export function FeaturedCategoryBadge({ active = false, className = '' }: FeaturedCategoryBadgeProps) {
  return (
    <span
      className={`inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide ${
        active ? 'bg-white text-[var(--store-primary)]' : 'bg-[var(--store-primary)] text-white'
      } ${className}`}
    >
      Destacados
    </span>
  )
}
