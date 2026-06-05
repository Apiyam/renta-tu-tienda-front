import { useEffect } from 'react'
import { createPortal } from 'react-dom'

interface StoreToastProps {
  message: string | null
  onDismiss: () => void
  durationMs?: number
}

export function StoreToast({ message, onDismiss, durationMs = 2600 }: StoreToastProps) {
  useEffect(() => {
    if (!message) return
    const t = window.setTimeout(onDismiss, durationMs)
    return () => window.clearTimeout(t)
  }, [message, durationMs, onDismiss])

  if (!message) return null

  return createPortal(
    <div
      className="fixed left-1/2 -translate-x-1/2 z-[80] max-w-lg w-[calc(100%-2rem)] pointer-events-none"
      style={{ bottom: 'calc(5rem + env(safe-area-inset-bottom))' }}
      role="status"
      aria-live="polite"
    >
      <div className="mx-auto max-w-sm rounded-xl bg-neutral-900 text-white px-4 py-3 shadow-lg text-center typography-text-sm font-medium">
        {message}
      </div>
    </div>,
    document.body,
  )
}
