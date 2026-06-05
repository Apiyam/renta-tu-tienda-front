import { useState } from 'react'
import {
  SfButton,
  SfIconClose,
  SfIconSearch,
  SfIconTune,
  SfInput,
} from '@storefront-ui/react'
import { buildHeaderStyle, resolveHeaderLayout, type StoreThemeConfig } from '../../lib/headerConfig'
import { StoreHeaderShareButton } from './StoreHeaderShareButton'

interface StoreHeaderProps {
  storeName: string
  tagline?: string | null
  storeDescription?: string | null
  logo?: string | null
  theme?: StoreThemeConfig
  companySlug?: string
  search?: string
  onSearchChange?: (value: string) => void
  showFilterButton?: boolean
  filterActiveCount?: number
  onFilterClick?: () => void
}

function StoreSearchField({
  value,
  onChange,
  className = 'mt-3',
}: {
  value: string
  onChange: (v: string) => void
  className?: string
}) {
  return (
    <form
      role="search"
      className={className}
      onSubmit={(event) => {
        event.preventDefault()
      }}
    >
      <SfInput
        value={value}
        type="search"
        placeholder="Buscar productos..."
        wrapperClassName="bg-white/95 rounded-full h-11 pr-0 shadow-inner border border-white/30"
        className="[&::-webkit-search-cancel-button]:appearance-none text-neutral-800 placeholder:text-neutral-500"
        slotPrefix={<SfIconSearch className="text-neutral-500 ml-1" />}
        onChange={(event) => onChange(event.target.value)}
      />
    </form>
  )
}

export function StoreHeader({
  storeName,
  tagline,
  storeDescription,
  logo,
  theme,
  companySlug,
  search = '',
  onSearchChange,
  showFilterButton = false,
  filterActiveCount = 0,
  onFilterClick,
}: StoreHeaderProps) {
  const [searchExpanded, setSearchExpanded] = useState(false)
  const layout = resolveHeaderLayout(theme?.header)
  const fixedHeight = layout.layoutHeight > 0 ? layout.layoutHeight : undefined
  const headerStyle = theme
    ? {
        ...buildHeaderStyle(theme, theme.header),
        color: theme.tertiaryFontColor,
      }
    : undefined

  const onPrimary = theme?.tertiaryFontColor ?? '#faf6f1'
  const onPrimaryMuted = theme?.secondaryFontColor ?? 'rgba(255,255,255,0.85)'
  const logoPx = layout.logoSize
  const canSearch = layout.searchMode !== 'hidden' && !!onSearchChange
  const showInlineSearch = canSearch && layout.searchMode === 'inline'
  const showIconSearch = canSearch && layout.searchMode === 'icon'
  const showBelowSearch = canSearch && layout.searchMode === 'below'
  const showBarFilters = layout.filterMode === 'bar' && showFilterButton && !!onFilterClick

  const logoNode = logo ? (
    <img
      src={logo}
      alt={storeName}
      style={{ width: logoPx, height: logoPx }}
      className="shrink-0 rounded-xl object-contain bg-white/10 p-0.5 ring-1 ring-white/20"
    />
  ) : (
    <div
      style={{ width: logoPx, height: logoPx }}
      className="shrink-0 rounded-xl flex items-center justify-center font-semibold bg-white/10 ring-1 ring-white/20"
      aria-hidden
    >
      {storeName.charAt(0).toUpperCase()}
    </div>
  )

  const titleNode =
    layout.showTitle || (layout.showTagline && tagline) ? (
      <div className="min-w-0">
        {layout.showTitle ? (
          <h1
            className="font-display text-lg font-semibold leading-tight truncate"
            style={{ color: onPrimary }}
          >
            {storeName}
          </h1>
        ) : null}
        {layout.showTagline && tagline ? (
          <p className="text-xs mt-0.5 line-clamp-2 leading-snug" style={{ color: onPrimaryMuted }}>
            {tagline}
          </p>
        ) : null}
      </div>
    ) : null

  const searchIconButton =
    showIconSearch && !searchExpanded ? (
      <SfButton
        variant="tertiary"
        square
        className="shrink-0 hover:bg-white/15"
        style={{ color: onPrimary }}
        aria-label="Buscar"
        onClick={() => setSearchExpanded(true)}
      >
        <SfIconSearch />
      </SfButton>
    ) : null

  const shareButton =
    companySlug ? (
      <StoreHeaderShareButton
        companySlug={companySlug}
        storeName={storeName}
        storeDescription={storeDescription}
        primaryColor={theme?.primaryColor}
        iconColor={theme?.tertiaryFontColor}
      />
    ) : null

  const topActions = (
    <div className="flex items-center gap-1 shrink-0">
      {searchIconButton}
      {showIconSearch && searchExpanded ? (
        <SfButton
          variant="tertiary"
          square
          className="shrink-0 hover:bg-white/15"
          style={{ color: onPrimary }}
          aria-label="Cerrar búsqueda"
          onClick={() => setSearchExpanded(false)}
        >
          <SfIconClose />
        </SfButton>
      ) : null}
      {shareButton}
    </div>
  )

  return (
    <div className="sticky top-0 z-20 shadow-lg store-header-wrap">
      <header className="store-header flex flex-col" style={headerStyle}>
        <div
          className={`px-4 flex flex-col justify-center ${fixedHeight ? 'py-0' : 'pt-3 pb-1'}`}
          style={
            fixedHeight
              ? { minHeight: fixedHeight, height: fixedHeight }
              : undefined
          }
        >
          {layout.logoAlign === 'center' ? (
            <div className="relative flex flex-col items-center justify-center gap-2 w-full h-full">
              <div className="absolute right-0 top-1/2 -translate-y-1/2">{topActions}</div>
              {logoNode}
              {titleNode}
            </div>
          ) : (
            <div className="flex items-center justify-between gap-3 h-full">
              <div
                className={`flex items-center gap-3 min-w-0 flex-1 ${
                  layout.logoAlign === 'right' ? 'flex-row-reverse' : ''
                }`}
              >
                {logoNode}
                {titleNode}
              </div>
              {topActions}
            </div>
          )}
        </div>

        {(showInlineSearch || (showIconSearch && searchExpanded) || showBarFilters) ? (
          <div className="px-4 pb-3">
            {showInlineSearch ? (
              <StoreSearchField value={search} onChange={onSearchChange!} className="mt-0" />
            ) : null}

            {showIconSearch && searchExpanded ? (
              <StoreSearchField value={search} onChange={onSearchChange!} className="mt-2" />
            ) : null}

            {showBarFilters ? (
              <div className="mt-2 relative">
                <button
                  type="button"
                  className="w-40 flex items-center justify-center gap-2 h-10 rounded-full bg-white/95 text-neutral-800 text-sm font-medium shadow-inner border border-white/30 hover:bg-white transition-colors"
                  aria-label="Filtros y orden"
                  onClick={onFilterClick}
                >
                  <SfIconTune className="text-neutral-600" />
                  <span>Filtros y orden</span>
                  {filterActiveCount > 0 ? (
                    <span
                      className="min-w-[20px] h-5 flex items-center justify-center rounded-full text-[11px] font-bold px-1.5"
                      style={{
                        background: theme?.primaryColor ?? '#6f4a2e',
                        color: onPrimary,
                      }}
                    >
                      {filterActiveCount}
                    </span>
                  ) : null}
                </button>
              </div>
            ) : null}
          </div>
        ) : fixedHeight ? null : (
          <div className="pb-2" aria-hidden />
        )}
      </header>

      {showBelowSearch ? (
        <div className="bg-white/98 border-b border-neutral-200/80 px-4 py-2 shadow-sm">
          <StoreSearchField value={search} onChange={onSearchChange!} className="mt-0" />
        </div>
      ) : null}
    </div>
  )
}
