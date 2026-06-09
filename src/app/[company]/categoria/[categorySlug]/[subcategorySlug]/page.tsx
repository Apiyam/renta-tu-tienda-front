import { SeoJsonLd } from '@/components/SeoJsonLd'
import {
  getStoreCategoryMetadata,
  getStoreCategorySeoConfig,
} from '@/lib/store-data-server'
import { StorePage } from '@/views/StorePage'
import type { Metadata } from 'next'

type PageProps = {
  params: Promise<{ company: string; categorySlug: string; subcategorySlug: string }>
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { company, categorySlug, subcategorySlug } = await params
  return getStoreCategoryMetadata(company, categorySlug, subcategorySlug)
}

export default async function SubcategoryPage({ params }: PageProps) {
  const { company, categorySlug, subcategorySlug } = await params
  const seo = await getStoreCategorySeoConfig(company, categorySlug, subcategorySlug)

  return (
    <>
      <SeoJsonLd data={seo.jsonLd} />
      <StorePage />
    </>
  )
}
