export function buildStoreShareMessage(storeName: string, url: string): string {
  const name = storeName.trim() || 'mi tienda'
  return `¡Compra aquí! Mira el catálogo de ${name} aquí: ${url}`
}

export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text)
      return true
    }
  } catch {
    /* fallback below */
  }

  try {
    const textarea = document.createElement('textarea')
    textarea.value = text
    textarea.setAttribute('readonly', '')
    textarea.style.position = 'fixed'
    textarea.style.left = '-9999px'
    document.body.appendChild(textarea)
    textarea.select()
    const ok = document.execCommand('copy')
    document.body.removeChild(textarea)
    return ok
  } catch {
    return false
  }
}

export async function shareOrCopyUrl(options: {
  url: string
  title: string
  text: string
}): Promise<'shared' | 'copied' | 'cancelled' | 'failed'> {
  const shareData: ShareData = {
    title: options.title,
    text: options.text,
    url: options.url,
  }

  if (typeof navigator.share === 'function') {
    try {
      if (!navigator.canShare || navigator.canShare(shareData)) {
        await navigator.share(shareData)
        return 'shared'
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        return 'cancelled'
      }
    }
  }

  const copied = await copyToClipboard(`${options.text}`.trim())
  return copied ? 'copied' : 'failed'
}
