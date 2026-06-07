import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  SfIconCall,
  SfIconContactSupport,
  SfIconEmail,
  SfIconLocationOn,
  SfIconSchedule,
} from '@storefront-ui/react'
import { fetchStoreContact } from '../lib/api'
import type { StoreContactInfo } from '../lib/contactTypes'
import { isRichDescription } from '../lib/descriptionHtml'
import { SocialLinks } from '../components/store/SocialLinks'
import { ErrorAlert, LoadingState } from '../components/ui/StatusBlocks'
import { StoreLoaderBar } from '../components/store/StoreLoader'
import { useStoreShell } from '../lib/storeShell'
import { ContactSectionCard } from '../components/store/ContactSectionCard'
import { ProductImageGallery } from '../components/store/ProductImageGallery'
import { ProductImage } from '../components/store/ProductImage'
import { StoreSeoHead } from '../components/store/StoreSeoHead'
import { StoreOpenYourStoreCta } from '../components/store/StoreOpenYourStoreCta'
import { buildStoreContactSeo } from '../lib/seo'

function whatsappUrl(phone: string) {
  const digits = phone.replace(/\D/g, '')
  return digits ? `https://wa.me/${digits}` : ''
}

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

export function StoreContactPage() {
  const { company } = useStoreShell()
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [contact, setContact] = useState<StoreContactInfo | null>(null)

  const loadData = useCallback(async () => {
    if (!company) {
      setError('URL de tienda inválida')
      setLoading(false)
      return
    }
    setLoading(true)
    setError(null)
    try {
      const data = await fetchStoreContact(company)
      setContact(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al cargar contacto')
    } finally {
      setLoading(false)
    }
  }, [company])

  useEffect(() => {
    loadData()
  }, [loadData])

  const seoConfig = useMemo(
    () => (company && contact ? buildStoreContactSeo(company, contact) : null),
    [company, contact],
  )

  if (loading) {
    return (
      <>
        <StoreLoaderBar />
        <LoadingState label="Cargando contacto..." />
      </>
    )
  }

  const wa = contact?.whatsapp ? whatsappUrl(contact.whatsapp) : ''

  return (
    <div className="md:h-full md:overflow-y-auto">
      <StoreSeoHead config={seoConfig} />
      {error ? <ErrorAlert message={error} onRetry={loadData} /> : null}

      {!error && contact ? (
        <div className="px-4 py-4 pb-2 space-y-4 md:px-6 md:py-6 md:grid md:grid-cols-2 md:gap-4 md:space-y-0 md:items-start">
          <section className="rounded-2xl border border-neutral-200 bg-white shadow-sm overflow-hidden md:col-span-2">
            <div className="px-4 py-5 text-center bg-white">
              <div className="mx-auto w-20 h-20 rounded-2xl overflow-hidden bg-neutral-100 border border-neutral-200 mb-3">
                <ProductImage
                  src={contact.logo}
                  logo={contact.logo}
                  alt={contact.store_name}
                  logoClassName="w-full h-full object-cover"
                />
              </div>
              <h1 className="font-display text-xl font-bold text-neutral-900">{contact.store_name}</h1>
              {contact.tagline ? (
                <p className="typography-text-sm text-neutral-600 mt-1">{contact.tagline}</p>
              ) : null}
            </div>

            {
              /*
              {(contact.contact_name || contact.email || wa) && (
              <div className="px-4 pb-4 flex flex-col gap-2 border-t border-neutral-100 pt-4">
                {contact.contact_name ? (
                  <p className="typography-text-sm text-neutral-700">
                    <span className="text-neutral-500">Contacto:</span>{' '}
                    <strong>{contact.contact_name}</strong>
                  </p>
                ) : null}
                {contact.email ? (
                  <a href={`mailto:${contact.email}`} className="typography-text-sm store-price underline">
                    {contact.email}
                  </a>
                ) : null}
                {wa ? (
                  <a
                    href={wa}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex w-full items-center justify-center gap-2 rounded-full px-4 py-2.5 typography-text-sm font-semibold store-btn-cart mt-1 no-underline"
                  >
                    <WhatsAppIcon className="w-5 h-5" />
                    Escribir por WhatsApp
                  </a>
                ) : null}
              </div>
            )}
              
               */
            }

            {contact.description ? (
              <div className="px-4 pb-4 border-t border-neutral-100 pt-3">
                {isRichDescription(contact.description) ? (
                  <div
                    className="typography-text-sm text-neutral-700 leading-relaxed prose prose-sm max-w-none prose-p:my-1"
                    dangerouslySetInnerHTML={{ __html: contact.description }}
                  />
                ) : (
                  <p className="typography-text-sm text-neutral-700 leading-relaxed whitespace-pre-wrap">
                    {contact.description}
                  </p>
                )}
              </div>
            ) : null}
          </section>

          <ContactSectionCard title="Redes sociales" icon={<SfIconContactSupport size="sm" />}>
            <SocialLinks socials={contact.socials} />
          </ContactSectionCard>

          <ContactSectionCard title="Horarios de atención" icon={<SfIconSchedule size="sm" />}>
            {contact.hours.length === 0 ? (
              <p className="typography-text-sm text-neutral-500">Sin horarios configurados.</p>
            ) : (
              <ul className="divide-y divide-neutral-100">
                {contact.hours.map((h) => (
                  <li
                    key={h.day}
                    className="flex justify-between items-center gap-3 py-2.5 typography-text-sm"
                  >
                    <span className="font-medium text-neutral-800">{h.day}</span>
                    <span className={h.isOpen ? 'text-neutral-600 tabular-nums' : 'text-neutral-400'}>
                      {h.isOpen ? `${h.start} – ${h.end}` : 'Cerrado'}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </ContactSectionCard>

          {contact.gallery_images.length > 0 ? (
            <ContactSectionCard
              title="Galería"
              icon={
                <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current" aria-hidden>
                  <path d="M21 19V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z" />
                </svg>
              }
            >
              <div className="-mx-4 -mb-4 overflow-hidden">
                <ProductImageGallery
                  images={contact.gallery_images}
                  logo={contact.logo}
                  alt={`Galería de ${contact.store_name}`}
                />
              </div>
            </ContactSectionCard>
          ) : null}

          {contact.locations.length > 0 ? (
            <ContactSectionCard title="Ubicaciones" icon={<SfIconLocationOn size="sm" />}>
              <ul className="space-y-3">
                {contact.locations.map((loc) => (
                  <li
                    key={loc.id}
                    className="rounded-xl border border-neutral-200 bg-neutral-50 p-4"
                  >
                    <p className="font-semibold text-neutral-900">{loc.name}</p>
                    {loc.street ? (
                      <p className="typography-text-sm text-neutral-600 mt-2 flex gap-2">
                        <SfIconLocationOn className="shrink-0 text-neutral-400" size="sm" />
                        <span>{loc.street}</span>
                      </p>
                    ) : null}
                    {loc.phone ? (
                      <p className="typography-text-sm text-neutral-600 mt-1.5 flex gap-2 items-center">
                        <SfIconCall className="shrink-0 text-neutral-400" size="sm" />
                        <a href={`tel:${loc.phone.replace(/\s/g, '')}`} className="store-price underline">
                          {loc.phone}
                        </a>
                      </p>
                    ) : null}
                    {loc.email ? (
                      <p className="typography-text-sm text-neutral-600 mt-1.5 flex gap-2 items-center">
                        <SfIconEmail className="shrink-0 text-neutral-400" size="sm" />
                        <a href={`mailto:${loc.email}`} className="store-price underline break-all">
                          {loc.email}
                        </a>
                      </p>
                    ) : null}
                    {loc.website ? (
                      <a
                        href={loc.website.startsWith('http') ? loc.website : `https://${loc.website}`}
                        target="_blank"
                        rel="noreferrer"
                        className="typography-text-sm store-price inline-block mt-2 font-medium underline"
                      >
                        Ver sitio web
                      </a>
                    ) : null}
                  </li>
                ))}
              </ul>
            </ContactSectionCard>
          ) : null}

          <StoreOpenYourStoreCta variant="featured" />
        </div>
      ) : null}
    </div>
  )
}
