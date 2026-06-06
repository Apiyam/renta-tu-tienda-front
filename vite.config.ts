import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

function siteOriginFromEnv(env: Record<string, string>): string {
  const raw = env.VITE_SITE_URL?.trim() || env.VERCEL_URL?.trim() || ''
  if (!raw) return ''
  if (raw.startsWith('http://') || raw.startsWith('https://')) return raw.replace(/\/+$/, '')
  return `https://${raw.replace(/\/+$/, '')}`
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const siteOrigin = siteOriginFromEnv(env)

  return {
    plugins: [
      react(),
      tailwindcss(),
      {
        name: 'inject-site-origin',
        transformIndexHtml(html) {
          return html.replaceAll('__SITE_ORIGIN__', siteOrigin)
        },
      },
    ],
    server: {
      port: 5173,
      host: true,
    },
  }
})
