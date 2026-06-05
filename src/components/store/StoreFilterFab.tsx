import { SfIconTune } from '@storefront-ui/react'

interface StoreFilterFabProps {
  activeCount?: number
  primaryColor?: string
  onPrimaryColor?: string
  onClick: () => void
}

export function StoreFilterFab({
  activeCount = 0,
  primaryColor = '#6f4a2e',
  onPrimaryColor = '#faf6f1',
  onClick,
}: StoreFilterFabProps) {
  return (
    <button
      type="button"
      className="fixed left-4 bottom-[5.5rem] z-30 w-12 h-12 rounded-full shadow-lg flex items-center justify-center transition-transform hover:scale-105 active:scale-95"
      style={{ background: primaryColor, color: onPrimaryColor }}
      aria-label="Filtros y orden"
      onClick={onClick}
    >
      <SfIconTune />
      {activeCount > 0 ? (
        <span
          className="absolute -top-0.5 -right-0.5 min-w-[20px] h-5 flex items-center justify-center rounded-full text-[11px] font-bold px-1 bg-white text-neutral-900 shadow"
        >
          {activeCount}
        </span>
      ) : null}
    </button>
  )
}
