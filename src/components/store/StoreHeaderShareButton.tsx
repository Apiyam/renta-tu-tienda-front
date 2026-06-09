import { useMemo, useState } from 'react'
import { usePathname } from 'next/navigation'
import { SfIconShare } from '@storefront-ui/react'
import { buildStoreSharePayload, shareOrCopyUrl, type StoreShareKind } from '../../lib/share'
import { useStoreShell } from '../../lib/storeShell'
import { usePostHog } from '@posthog/react'

interface StoreHeaderShareButtonProps {
  companySlug: string
  storeName?: string
  primaryColor?: string
  iconColor?: string
}

const SHARE_ARIA_LABEL: Record<StoreShareKind, string> = {
  product: 'Compartir producto',
  category: 'Compartir categoría',
  contact: 'Compartir contacto',
  store: 'Compartir tienda',
}

export function StoreHeaderShareButton({
  companySlug,
  storeName,
  primaryColor = '#6f4a2e',
  iconColor = '#faf6f1',
}: StoreHeaderShareButtonProps) {
  const [shareMsg, setShareMsg] = useState<string | null>(null)
  const pathname = usePathname()
  const { catalogData, shareEnrichment } = useStoreShell()
  const posthog = usePostHog()
  const displayName = storeName?.trim() || 'mi tienda'

  const sharePayload = useMemo(
    () =>
      buildStoreSharePayload({
        storeName: displayName,
        companySlug,
        pathname,
        categories: catalogData?.categories,
        subcategories: catalogData?.allSubcategories,
        productName: shareEnrichment.productName,
      }),
    [
      displayName,
      companySlug,
      pathname,
      catalogData?.categories,
      catalogData?.allSubcategories,
      shareEnrichment.productName,
    ],
  )

  const shareStore = async () => {
    const result = await shareOrCopyUrl({
      url: sharePayload.url,
      title: sharePayload.title,
      text: sharePayload.text,
    })

    if (result === 'cancelled') return

    posthog?.capture('store_shared', {
      store: companySlug,
      method: result,
      kind: sharePayload.kind,
    })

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
        aria-label={SHARE_ARIA_LABEL[sharePayload.kind]}
        onClick={shareStore}
      >
        <SfIconShare />
      </button>
    </div>
  )
}
