/** URL del panel de administración (Next.js dash). */
export function getDashLoginUrl(): string {
  const base = import.meta.env.VITE_DASH_URL?.trim().replace(/\/+$/, '')
  return base ? `${base}/clientes/login` : 'https://app.rentatutienda.com/clientes/login'
}
