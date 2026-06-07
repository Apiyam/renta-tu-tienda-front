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
