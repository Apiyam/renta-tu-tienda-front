import Link from 'next/link'

export default function NotFound() {
  return (
    <div className="min-h-dvh flex flex-col items-center justify-center gap-4 p-6 text-center">
      <h1 className="text-2xl font-semibold text-neutral-900">Página no encontrada</h1>
      <p className="text-neutral-600">La ruta que buscas no existe.</p>
      <Link href="/" className="text-primary-600 underline">
        Ir al inicio
      </Link>
    </div>
  )
}
