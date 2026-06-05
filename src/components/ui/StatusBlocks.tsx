import { SfButton } from '@storefront-ui/react'

interface LoadingStateProps {
  label?: string
}

export function LoadingState({ label = 'Cargando...' }: LoadingStateProps) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-16 text-neutral-600">
      <div className="store-spinner" aria-label={label} />
      <p className="typography-text-sm">{label}</p>
    </div>
  )
}

interface ErrorAlertProps {
  message: string
  onRetry?: () => void
}

export function ErrorAlert({ message, onRetry }: ErrorAlertProps) {
  return (
    <div className="mx-4 my-6 rounded-xl border border-negative-200 bg-negative-50 p-4 text-negative-800">
      <div className="flex flex-col gap-3">
        <p className="typography-text-sm">{message}</p>
        {onRetry ? (
          <SfButton size="sm" variant="secondary" onClick={onRetry}>
            Reintentar
          </SfButton>
        ) : null}
      </div>
    </div>
  )
}

interface SuccessAlertProps {
  message: string
}

export function SuccessAlert({ message }: SuccessAlertProps) {
  return (
    <div className="mb-4 rounded-xl border border-positive-200 bg-positive-50 p-4 text-positive-800">
      <p className="typography-text-sm">{message}</p>
    </div>
  )
}
