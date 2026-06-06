import { rewrite } from '@vercel/functions'

/** User-agents de previews sociales (WhatsApp, Facebook, X, etc.) */
const BOT_UA =
  /facebookexternalhit|WhatsApp|whatsapp|twitterbot|linkedinbot|slackbot|telegrambot|discordbot|embedly|quora link preview|redditbot|pinterest|vkshare|W3C_Validator/i

export const config = {
  matcher: [
    '/((?!api/|assets/|landing/|og/|imgs/|favicon|logo\\.png|icons\\.svg|.*\\.(?:jpg|jpeg|png|webp|svg|ico|css|js|map|woff2?|txt)).*)',
  ],
}

export default function middleware(request: Request) {
  const ua = request.headers.get('user-agent') ?? ''
  if (!BOT_UA.test(ua)) return

  const url = new URL(request.url)
  if (url.pathname === '/') return

  const target = new URL('/api/og-html', url.origin)
  target.searchParams.set('path', url.pathname)
  return rewrite(target)
}
