import { ChevronLeft, ChevronRight } from 'lucide-react'

function pageWindow(current, total) {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1)
  const pages = new Set([1, total, current, current - 1, current + 1])
  if (current <= 3) [2, 3, 4].forEach((p) => pages.add(p))
  if (current >= total - 2) [total - 1, total - 2, total - 3].forEach((p) => pages.add(p))
  const sorted = [...pages].filter((p) => p >= 1 && p <= total).sort((a, b) => a - b)
  const result = []
  sorted.forEach((p, i) => {
    if (i && p - sorted[i - 1] > 1) result.push(`gap-${p}`)
    result.push(p)
  })
  return result
}

export default function Pagination({ page, pageCount, onChange, className = '' }) {
  if (!pageCount || pageCount <= 1) return null
  const base =
    'inline-flex h-9 min-w-9 items-center justify-center rounded-md border px-2.5 text-xs font-semibold transition-colors disabled:pointer-events-none disabled:opacity-40'
  return (
    <nav aria-label="Pagination" className={`flex items-center gap-1.5 ${className}`}>
      <button type="button" className={`${base} gap-1 border-stone-200 bg-white text-stone-600 hover:border-stone-400`} onClick={() => onChange(page - 1)} disabled={page <= 1}>
        <ChevronLeft className="h-3.5 w-3.5" /> <span className="hidden sm:inline">PREV</span>
      </button>
      {pageWindow(page, pageCount).map((p) =>
        typeof p === 'string' ? (
          <span key={p} className="px-1 text-stone-400">
            …
          </span>
        ) : (
          <button
            key={p}
            type="button"
            onClick={() => onChange(p)}
            aria-current={p === page ? 'page' : undefined}
            className={`${base} ${p === page ? 'border-indigo-deep bg-indigo-deep text-white' : 'border-stone-200 bg-white text-stone-700 hover:border-stone-400'}`}
          >
            {p}
          </button>
        ),
      )}
      <button type="button" className={`${base} gap-1 border-stone-200 bg-white text-stone-600 hover:border-stone-400`} onClick={() => onChange(page + 1)} disabled={page >= pageCount}>
        <span className="hidden sm:inline">NEXT</span> <ChevronRight className="h-3.5 w-3.5" />
      </button>
    </nav>
  )
}
