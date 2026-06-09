import { SeoJsonLd } from '@/components/SeoJsonLd'
import {
  getStoreCategoryMetadata,
  getStoreCategorySeoConfig,
} from '@/lib/store-data-server'
import { StorePage } from '@/views/StorePage'
import type { Metadata } from 'next'

type PageProps = {
  params: Promise<{ company: string; categorySlug: string }>
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { company, categorySlug } = await params
  return getStoreCategoryMetadata(company, categorySlug)
}

export default async function CategoryPage({ params }: PageProps) {
  const { company, categorySlug } = await params
  const seo = await getStoreCategorySeoConfig(company, categorySlug)

  return (
    <>
      <SeoJsonLd data={seo.jsonLd} />
      <StorePage />
    </>
  )
}
