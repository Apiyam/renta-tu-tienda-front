export function formatPrice(value: number) {
  const amount = value.toLocaleString('es-MX', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  })
  return `$${amount} MXN`
}

export function imageSrc(value: string | null | undefined) {
  if (!value) return null
  if (
    value.startsWith('data:') ||
    value.startsWith('http://') ||
    value.startsWith('https://') ||
    value.startsWith('/')
  ) {
    return value
  }
  return `data:image/jpeg;base64,${value}`
}
