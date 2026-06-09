import { getStoreCartMetadata } from '@/lib/store-data-server'
import { StoreCheckoutPage } from '@/views/StoreCheckoutPage'
import type { Metadata } from 'next'

type PageProps = {
  params: Promise<{ company: string }>
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { company } = await params
  return getStoreCartMetadata(company)
}

export default function CheckoutPage() {
  return <StoreCheckoutPage />
}
