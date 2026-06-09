'use client'

import { useRouter } from 'next/navigation'
import { StoreSeoHead } from '../components/store/StoreSeoHead'
import { buildStoreCatalogSeo } from '../lib/seo'
import { useStoreShell } from '../lib/storeShell'

export function StoreHomePage() {
  const { company, branding } = useStoreShell()
  const router = useRouter()

  const seoConfig = company && branding ? buildStoreCatalogSeo(company, branding) : null

  return (
    <>
      <StoreSeoHead config={seoConfig} />
      <div className="p-4">
        <button
          type="button"
          className="text-sm text-primary-600 underline"
          onClick={() => {
            const value = window.prompt('Slug de tienda')
            if (value?.trim()) router.push(`/${value.trim()}`)
          }}
        >
          Ir a tienda
        </button>
      </div>
    </>
  )
}
