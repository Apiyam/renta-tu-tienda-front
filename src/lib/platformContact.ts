/** WhatsApp de Renta tu tienda para prospectos (México +52). */
export const PLATFORM_WHATSAPP_DIGITS = '527775443825'
export const PLATFORM_WHATSAPP_DISPLAY = '777 544 3825'

export function platformWhatsAppUrl(message?: string): string {
  const base = `https://wa.me/${PLATFORM_WHATSAPP_DIGITS}`
  if (!message?.trim()) return base
  return `${base}?text=${encodeURIComponent(message.trim())}`
}

export const PLATFORM_WHATSAPP_MESSAGE =
  'Hola, me interesa abrir mi tienda en Renta tu tienda. ¿Me pueden dar más información?'
