function readEnv(primary: string, fallback?: string): string {
  const primaryValue = process.env[primary]?.trim()
  if (primaryValue) return primaryValue
  if (fallback) {
    const fallbackValue = process.env[fallback]?.trim()
    if (fallbackValue) return fallbackValue
  }
  return ''
}

export function getPublicEnv() {
  return {
    supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL || readEnv('NEXT_PUBLIC_SUPABASE_URL', 'VITE_SUPABASE_URL'),
    supabaseAnonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || readEnv('NEXT_PUBLIC_SUPABASE_ANON_KEY', 'VITE_SUPABASE_ANON_KEY'),
    siteUrl: process.env.NEXT_PUBLIC_SITE_URL || readEnv('NEXT_PUBLIC_SITE_URL', 'VITE_SITE_URL'),
    dashUrl: process.env.NEXT_PUBLIC_DASH_URL || readEnv('NEXT_PUBLIC_DASH_URL', 'VITE_DASH_URL'),
    posthogToken: process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN || readEnv('NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN', 'VITE_POSTHOG_PROJECT_TOKEN'),
    posthogHost: process.env.NEXT_PUBLIC_POSTHOG_HOST || readEnv('NEXT_PUBLIC_POSTHOG_HOST', 'VITE_POSTHOG_HOST'),
  }
}

export function resolveSiteOrigin(): string {
  const fromEnv = getPublicEnv().siteUrl
  if (fromEnv) return fromEnv.replace(/\/+$/, '')

  const vercelUrl = process.env.VERCEL_URL?.trim()
  if (vercelUrl) {
    const normalized = vercelUrl.replace(/\/+$/, '')
    return normalized.startsWith('http') ? normalized : `https://${normalized}`
  }

  if (typeof window !== 'undefined') return window.location.origin
  return ''
}
