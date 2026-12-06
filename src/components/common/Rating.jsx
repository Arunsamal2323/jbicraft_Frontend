import { Star } from 'lucide-react'
import { formatRating, toNumber } from '../../utils/format'

/** Read-only star rating with partial fill. */
export function Stars({ value = 0, size = 'h-3.5 w-3.5', className = '' }) {
  const rating = Math.max(0, Math.min(5, toNumber(value)))
  return (
    <span className={`inline-flex items-center gap-0.5 ${className}`} aria-label={`Rated ${formatRating(rating)} out of 5`} role="img">
      {[0, 1, 2, 3, 4].map((i) => {
        const fill = Math.max(0, Math.min(1, rating - i))
        return (
          <span key={i} className="relative inline-block">
            <Star className={`${size} text-stone-300`} strokeWidth={1.5} aria-hidden="true" />
            {fill > 0 && (
              <span className="absolute inset-0 overflow-hidden" style={{ width: `${fill * 100}%` }}>
                <Star className={`${size} fill-amber-400 text-amber-400`} strokeWidth={1.5} aria-hidden="true" />
              </span>
            )}
          </span>
        )
      })}
    </span>
  )
}

export function RatingInline({ rating, count, className = '' }) {
  if (!toNumber(rating) && !count) {
    return <span className={`text-[11px] text-stone-400 ${className}`}>No ratings yet</span>
  }
  return (
    <span className={`inline-flex items-center gap-1.5 text-[11px] ${className}`}>
      <Stars value={rating} />
      <span className="font-semibold text-stone-700">{formatRating(rating)}</span>
      {count !== undefined && <span className="text-stone-400">({count})</span>}
    </span>
  )
}

/** Interactive 1–5 star picker for review forms. */
export function StarInput({ value, onChange, id, invalid }) {
  return (
    <div role="radiogroup" aria-labelledby={id} className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          role="radio"
          aria-checked={value === star}
          aria-label={`${star} star${star > 1 ? 's' : ''}`}
          onClick={() => onChange(star)}
          className="rounded p-0.5 transition-transform hover:scale-110"
        >
          <Star
            className={`h-7 w-7 ${star <= value ? 'fill-amber-400 text-amber-400' : invalid ? 'text-red-300' : 'text-stone-300'}`}
            strokeWidth={1.5}
          />
        </button>
      ))}
    </div>
  )
}
