import { useState } from 'react'
import { SfIconShare } from '@storefront-ui/react'
import { shareOrCopyUrl } from '../../lib/share'
import { stripHtmlToText } from '../../lib/descriptionHtml'

interface StoreHeaderShareButtonProps {
  companySlug: string
  storeName?: string
  storeDescription?: string | null
  primaryColor?: string
  iconColor?: string
}

export function StoreHeaderShareButton({
  companySlug,
  storeName,
  storeDescription,
  primaryColor = '#6f4a2e',
  iconColor = '#faf6f1',
}: StoreHeaderShareButtonProps) {
  const [shareMsg, setShareMsg] = useState<string | null>(null)
  const displayName = storeName?.trim() || 'Tiendita'
  const plainDescription = storeDescription ? stripHtmlToText(storeDescription).trim() : ''
  const shareText = plainDescription || `Mira el catálogo de ${displayName}`
  const storeUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}/${companySlug}`
      : `/${companySlug}`

  const shareStore = async () => {
    const result = await shareOrCopyUrl({
      url: storeUrl,
      title: displayName,
      text: shareText,
    })

    if (result === 'cancelled') return

    if (result === 'shared' || result === 'copied') {
      setShareMsg(result === 'shared' ? 'Compartido' : 'Enlace copiado')
    } else {
      setShareMsg('Copia el enlace desde la barra de direcciones')
    }

    setTimeout(() => setShareMsg(null), 2500)
  }

  return (
    <div className="relative shrink-0">
      {shareMsg ? (
        <span className="absolute right-0 top-full mt-1 z-10 text-[10px] bg-neutral-900 text-white px-2 py-1 rounded-lg shadow-md whitespace-nowrap max-w-[160px] text-right">
          {shareMsg}
        </span>
      ) : null}
      <button
        type="button"
        className="inline-flex items-center justify-center w-11 h-11 rounded-full shadow-md hover:opacity-95 active:scale-95 transition-transform"
        style={{ background: primaryColor, color: iconColor }}
        aria-label="Compartir tienda"
        onClick={shareStore}
      >
        <SfIconShare />
      </button>
    </div>
  )
}
