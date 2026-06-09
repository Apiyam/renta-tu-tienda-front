import { getOgProductImage } from '@/lib/og-product-image'
import { NextRequest, NextResponse } from 'next/server'

export const runtime = 'nodejs'

export async function GET(request: NextRequest) {
  const company = request.nextUrl.searchParams.get('company')?.trim()
  const productId = request.nextUrl.searchParams.get('id')?.trim()

  if (!company || !productId) {
    return new NextResponse('Not found', { status: 404 })
  }

  try {
    const result = await getOgProductImage(company, productId)
    if (!result) {
      return new NextResponse('Not found', { status: 404 })
    }

    if (result.kind === 'redirect') {
      return NextResponse.redirect(result.url, 302)
    }

    return new NextResponse(new Uint8Array(result.buffer), {
      status: 200,
      headers: {
        'Content-Type': result.contentType,
        'Cache-Control': 'public, s-maxage=86400, stale-while-revalidate=604800',
      },
    })
  } catch {
    return new NextResponse('Error', { status: 500 })
  }
}
