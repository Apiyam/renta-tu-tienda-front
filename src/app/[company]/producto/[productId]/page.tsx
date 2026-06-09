import { SeoJsonLd } from '@/components/SeoJsonLd'
import {
  getStoreProductMetadata,
  getStoreProductSeoConfig,
} from '@/lib/store-data-server'
import { StoreProductPage } from '@/views/StoreProductPage'
import type { Metadata } from 'next'

type PageProps = {
  params: Promise<{ company: string; productId: string }>
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { company, productId } = await params
  return getStoreProductMetadata(company, productId)
}

export default async function ProductPage({ params }: PageProps) {
  const { company, productId } = await params
  const seo = await getStoreProductSeoConfig(company, productId)

  return (
    <>
      <SeoJsonLd data={seo.jsonLd} />
      <StoreProductPage />
    </>
  )
}
