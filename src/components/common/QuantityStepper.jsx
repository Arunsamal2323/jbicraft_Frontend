import { Minus, Plus } from 'lucide-react'
import Spinner from './Spinner'

export default function QuantityStepper({ value, onChange, min = 1, max = 10, disabled, loading, size = 'md', label = 'Quantity' }) {
  const h = size === 'sm' ? 'h-8' : 'h-10'
  const w = size === 'sm' ? 'w-8' : 'w-10'
  return (
    <div className={`inline-flex ${h} items-center rounded-lg border border-stone-300 bg-white`} role="group" aria-label={label}>
      <button
        type="button"
        className={`flex ${h} ${w} items-center justify-center rounded-l-lg text-stone-600 transition-colors hover:bg-stone-100 disabled:opacity-35`}
        onClick={() => onChange(value - 1)}
        disabled={disabled || loading || value <= min}
        aria-label="Decrease quantity"
      >
        <Minus className="h-3.5 w-3.5" />
      </button>
      <span className="flex min-w-9 items-center justify-center px-1 text-sm font-semibold tabular-nums" aria-live="polite">
        {loading ? <Spinner className="h-3.5 w-3.5 text-brand-600" /> : value}
      </span>
      <button
        type="button"
        className={`flex ${h} ${w} items-center justify-center rounded-r-lg text-stone-600 transition-colors hover:bg-stone-100 disabled:opacity-35`}
        onClick={() => onChange(value + 1)}
        disabled={disabled || loading || value >= max}
        aria-label="Increase quantity"
      >
        <Plus className="h-3.5 w-3.5" />
      </button>
    </div>
  )
}
