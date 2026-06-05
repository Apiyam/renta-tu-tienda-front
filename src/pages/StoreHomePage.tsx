import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { SfButton, SfInput } from '@storefront-ui/react'
import { applyStoreTheme, DEFAULT_THEME } from '../lib/theme'

export function StoreHomePage() {
  useEffect(() => {
    applyStoreTheme(DEFAULT_THEME)
  }, [])
  const navigate = useNavigate()
  const [slug, setSlug] = useState('')

  return (
    <section className="min-h-dvh flex flex-col items-center justify-center px-4 store-page-bg">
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
            navigate(`/${value}/tiendita/catalogo`)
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
          Ejemplo: <code className="text-neutral-700">/mi-tienda/tiendita/catalogo</code>
        </p>
      </div>
    </section>
  )
}
