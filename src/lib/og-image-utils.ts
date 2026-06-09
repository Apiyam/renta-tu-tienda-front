export function parseImagePayload(raw: string): { buffer: Buffer; contentType: string } | null {
  const trimmed = raw.trim()
  if (!trimmed) return null

  if (trimmed.startsWith('data:')) {
    const match = trimmed.match(/^data:([^;]+);base64,(.+)$/i)
    if (!match) return null
    return {
      contentType: match[1] || 'image/jpeg',
      buffer: Buffer.from(match[2], 'base64'),
    }
  }

  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
    return null
  }

  return {
    contentType: 'image/jpeg',
    buffer: Buffer.from(trimmed, 'base64'),
  }
}

export type OgImageResult =
  | { kind: 'redirect'; url: string }
  | { kind: 'buffer'; buffer: Buffer; contentType: string }

export function resolveRawImageForOg(raw: string | null | undefined): OgImageResult | null {
  if (!raw?.trim()) return null
  const src = raw.startsWith('data:') || raw.startsWith('http')
    ? raw
    : raw.startsWith('/') ? raw : `data:image/jpeg;base64,${raw}`

  if (src.startsWith('http://') || src.startsWith('https://')) {
    return { kind: 'redirect', url: src }
  }

  const parsed = parseImagePayload(src)
  if (!parsed) return null
  return { kind: 'buffer', buffer: parsed.buffer, contentType: parsed.contentType }
}
