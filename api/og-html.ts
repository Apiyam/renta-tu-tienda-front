import { renderOgHtml, resolveOgForPath, buildHomeOg, getSiteOrigin } from './_shared/seo-html'

export const config = {
  runtime: 'nodejs',
}

export default async function handler(request: Request): Promise<Response> {
  const url = new URL(request.url)
  const path = url.searchParams.get('path') || '/'
  const origin = getSiteOrigin()
  const redirectTarget = origin ? `${origin}${path.startsWith('/') ? path : `/${path}`}` : path

  try {
    const meta = await resolveOgForPath(path.startsWith('/') ? path : `/${path}`)
    const html = renderOgHtml(meta, redirectTarget)

    return new Response(html, {
      status: 200,
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
        'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
      },
    })
  } catch {
    const fallback = buildHomeOg(origin)
    const html = renderOgHtml(fallback, redirectTarget)
    return new Response(html, {
      status: 200,
      headers: { 'Content-Type': 'text/html; charset=utf-8' },
    })
  }
}
