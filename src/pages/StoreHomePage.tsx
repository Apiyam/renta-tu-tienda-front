import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { SfButton, SfInput } from '@storefront-ui/react'
import { applyStoreTheme, DEFAULT_THEME } from '../lib/theme'
import { StoreSeoHead } from '../components/store/StoreSeoHead'
import { buildHomeSeo } from '../lib/seo'

export function StoreHomePage() {
  useEffect(() => {
    applyStoreTheme(DEFAULT_THEME)
  }, [])
  const navigate = useNavigate()
  const [slug, setSlug] = useState('')
  const seoConfig = useMemo(() => buildHomeSeo(), [])

  return (
    <section className="min-h-dvh flex flex-col items-center justify-center px-4 store-page-bg">
      <StoreSeoHead config={seoConfig} />
      <div className="w-full max-w-md bg-white rounded-2xl border border-neutral-200 p-6 shadow-sm">
        <h1 className="font-display text-2xl font-semibold text-neutral-900">Tiendita</h1>
        <p className="typography-text-sm text-neutral-600 mt-2">
          Ingresa el slug de la tienda para ver su catálogo público.
        </p>
        <form
          className="mt-4 flex flex-col gap-3"
          onSubmit={(e) => {
            e.preventDefault()
            const value = slug.trim().toLowerCase()
            if (!value) return
            navigate(`/${value}`)
          }}
        >
          <SfInput
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            placeholder="mi-tienda"
          />
          <SfButton type="submit" className="store-btn-primary">
            Ver catálogo
          </SfButton>
        </form>
        <p className="typography-text-xs text-neutral-500 mt-4">
          Ejemplo: <code className="text-neutral-700">/mi-tienda</code>
        </p>
      </div>
    </section>
  )
}
