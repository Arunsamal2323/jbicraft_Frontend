import { ChevronRight } from 'lucide-react'
import { Link } from 'react-router-dom'

/** items: [{label, to?}] — the last item is the current page. */
export default function Breadcrumbs({ items, className = '' }) {
  return (
    <nav aria-label="Breadcrumb" className={className}>
      <ol className="flex flex-wrap items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em]">
        {items.map((item, index) => {
          const last = index === items.length - 1
          return (
            <li key={`${item.label}-${index}`} className="flex items-center gap-1.5">
              {item.to && !last ? (
                <Link to={item.to} className="text-brand-600 transition-colors hover:text-brand-800">
                  {item.label}
                </Link>
              ) : (
                <span className={last ? 'text-stone-700' : 'text-brand-600'} aria-current={last ? 'page' : undefined}>
                  {item.label}
                </span>
              )}
              {!last && <ChevronRight className="h-3 w-3 text-stone-400" aria-hidden="true" />}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
