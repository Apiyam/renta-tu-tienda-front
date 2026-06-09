/** URL del panel de administración (Next.js dash). */
export function getDashLoginUrl(): string {
  const base =
    process.env.NEXT_PUBLIC_DASH_URL?.trim().replace(/\/+$/, '') ||
    process.env.VITE_DASH_URL?.trim().replace(/\/+$/, '')
  return base ? `${base}` : 'https://app.rentatutienda.com'
}
