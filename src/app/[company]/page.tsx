import { SeoJsonLd } from '@/components/SeoJsonLd'
import { getStoreMetadata, getStoreSeoConfig } from '@/lib/store-data-server'
import { getStoreEntryRedirectPath } from '@/lib/store-entry-redirect'
import { StorePage } from '@/views/StorePage'
import type { Metadata } from 'next'
import { redirect } from 'next/navigation'

type PageProps = {
  params: Promise<{ company: string }>
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { company } = await params
  return getStoreMetadata(company)
}

export default async function CatalogPage({ params }: PageProps) {
  const { company } = await params
  const entryPath = await getStoreEntryRedirectPath(company)
  if (entryPath) redirect(entryPath)

  const seo = await getStoreSeoConfig(company)

  return (
    <>
      <SeoJsonLd data={seo.jsonLd} />
      <StorePage />
    </>
  )
}
