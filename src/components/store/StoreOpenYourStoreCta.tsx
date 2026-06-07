import {
  PLATFORM_WHATSAPP_DISPLAY,
  PLATFORM_WHATSAPP_MESSAGE,
  platformWhatsAppUrl,
} from '../../lib/platformContact'

function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden>
      <path
        fill="currentColor"
        d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.435 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"
      />
    </svg>
  )
}

interface StoreOpenYourStoreCtaProps {
  variant?: 'footer' | 'featured'
}

export function StoreOpenYourStoreCta({ variant = 'footer' }: StoreOpenYourStoreCtaProps) {
  const waUrl = platformWhatsAppUrl(PLATFORM_WHATSAPP_MESSAGE)

  if (variant === 'featured') {
    return (
      <section className="md:col-span-2 overflow-hidden rounded-2xl border border-teal-800/50 bg-[#163d32] p-6 md:p-8 text-center shadow-lg">
        <p className="text-xs font-bold uppercase tracking-widest text-teal-200 mb-2">
          Renta tu tienda
        </p>
        <h2 className="font-display text-xl md:text-2xl font-bold text-white leading-tight">
          ¿Quieres abrir tu tienda en línea?
        </h2>
        <p className="text-sm md:text-base text-white/85 mt-2 max-w-md mx-auto">
          Crea tu catálogo, recibe pedidos por WhatsApp y comparte tu link.{' '}
          <span className="font-semibold text-white">Contáctanos aquí.</span>
        </p>
        <a
          href={waUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-5 inline-flex w-full max-w-sm mx-auto items-center justify-center gap-3 rounded-2xl bg-[#25D366] px-5 py-4 text-base font-bold text-white shadow-lg shadow-emerald-900/30 transition-transform hover:scale-[1.02] active:scale-[0.98] no-underline"
        >
          <WhatsAppIcon className="h-7 w-7 shrink-0" />
          <span className="text-left leading-tight">
            Escríbenos por WhatsApp
            <span className="block text-sm font-semibold opacity-95">{PLATFORM_WHATSAPP_DISPLAY}</span>
          </span>
        </a>
      </section>
    )
  }

  return (
    <aside
      className="shrink-0 border-t border-teal-900/40 bg-[#163d32] px-4 py-4 md:px-6 md:py-5"
      aria-label="Abrir tu tienda con Renta tu tienda"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
        <div className="min-w-0 text-center sm:text-left">
          <p className="font-display text-base md:text-lg font-bold text-white leading-snug">
            ¿Quieres abrir tu tienda?
          </p>
          <p className="text-sm text-white/80 mt-0.5">
            Contáctanos aquí — te ayudamos a empezar
          </p>
        </div>
        <a
          href={waUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex shrink-0 items-center justify-center gap-2.5 rounded-xl bg-[#25D366] px-5 py-3.5 text-sm font-bold text-white shadow-md transition-transform hover:scale-[1.02] active:scale-[0.98] no-underline w-full sm:w-auto"
        >
          <WhatsAppIcon className="h-6 w-6" />
          <span>
            WhatsApp {PLATFORM_WHATSAPP_DISPLAY}
          </span>
        </a>
      </div>
    </aside>
  )
}
