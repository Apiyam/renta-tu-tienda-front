type ProductImageSource = {
  image?: string | null
  image_base64?: string | null
  images?: string[] | null
  metadata?: { images?: unknown } | null
}

export function getProductImages(source: ProductImageSource): string[] {
  if (Array.isArray(source.images) && source.images.length > 0) {
    return source.images.filter((url) => typeof url === 'string' && url.trim().length > 0)
  }

  const fromMeta = source.metadata?.images
  if (Array.isArray(fromMeta)) {
    const list = fromMeta.filter((url): url is string => typeof url === 'string' && url.trim().length > 0)
    if (list.length > 0) return list
  }

  const cover = source.image_base64 ?? source.image
  if (cover?.trim()) return [cover]
  return []
}
