'use client'

import { PostHogErrorBoundary, PostHogProvider } from '@posthog/react'
import posthog from 'posthog-js'
import { useEffect, type ReactNode } from 'react'
import { Analytics } from '@vercel/analytics/react'
import { CartProvider } from '@/lib/cart'
import { getPublicEnv } from '@/lib/env'

const { posthogToken, posthogHost } = getPublicEnv()

let posthogInitialized = false

function initPostHog() {
  if (posthogInitialized || !posthogToken) return
  posthog.init(posthogToken, {
    api_host: posthogHost || 'https://us.i.posthog.com',
    defaults: '2026-01-30',
  })
  posthogInitialized = true
}

export function AppProviders({ children }: { children: ReactNode }) {
  useEffect(() => {
    initPostHog()
  }, [])

  const content = (
    <CartProvider>
      <Analytics />
      {children}
    </CartProvider>
  )

  if (!posthogToken) return content

  return (
    <PostHogProvider client={posthog}>
      <PostHogErrorBoundary>{content}</PostHogErrorBoundary>
    </PostHogProvider>
  )
}
