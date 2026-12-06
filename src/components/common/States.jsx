import { AlertTriangle, PackageOpen, RefreshCw, WifiOff } from 'lucide-react'
import Button from './Button'

export function Skeleton({ className = '' }) {
  return <div className={`skeleton ${className}`} aria-hidden="true" />
}

export function EmptyState({ icon: Icon = PackageOpen, title, description, action, compact = false }) {
  return (
    <div className={`flex flex-col items-center text-center ${compact ? 'py-10' : 'py-16 sm:py-20'}`}>
      <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-full border border-gold-500/40 bg-cream-200 text-brand-600">
        <Icon className="h-7 w-7" aria-hidden="true" />
      </div>
      <h3 className="text-xl font-semibold sm:text-2xl">{title}</h3>
      {description && <p className="mt-2 max-w-md text-sm leading-relaxed text-stone-500">{description}</p>}
      {action && <div className="mt-6 flex flex-wrap justify-center gap-3">{action}</div>}
    </div>
  )
}

export function ErrorState({ error, title, onRetry, compact = false }) {
  const offline = error?.status === 0
  const Icon = offline ? WifiOff : AlertTriangle
  return (
    <div role="alert" className={`flex flex-col items-center text-center ${compact ? 'py-8' : 'py-16'}`}>
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-red-600">
        <Icon className="h-6 w-6" aria-hidden="true" />
      </div>
      <h3 className="text-lg font-semibold">{title || (offline ? 'You appear to be offline' : 'Something went wrong')}</h3>
      <p className="mt-1.5 max-w-md text-sm text-stone-500">{error?.message || 'Please try again.'}</p>
      {onRetry && (
        <Button variant="soft" size="sm" className="mt-5" onClick={onRetry}>
          <RefreshCw className="h-4 w-4" /> Try again
        </Button>
      )}
    </div>
  )
}

export function InlineAlert({ tone = 'error', children, className = '' }) {
  const tones = {
    error: 'border-red-200 bg-red-50 text-red-800',
    warning: 'border-amber-200 bg-amber-50 text-amber-900',
    info: 'border-gold-500/40 bg-cream-200 text-ink-700',
    success: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  }
  return (
    <div role={tone === 'error' ? 'alert' : 'status'} className={`rounded-lg border px-4 py-3 text-sm ${tones[tone]} ${className}`}>
      {children}
    </div>
  )
}
