import { getStoreContactMetadata } from '@/lib/store-data-server'
import { StoreContactPage } from '@/views/StoreContactPage'
import type { Metadata } from 'next'

type PageProps = {
  params: Promise<{ company: string }>
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { company } = await params
  return getStoreContactMetadata(company)
}

export default function ContactPage() {
  return <StoreContactPage />
}
