import { discountPercent, formatPrice, toNumber } from '../../utils/format'

/** Selling price + struck-through MRP + optional discount chip. */
export default function Price({ price, mrp, discount, size = 'md', showBadge = false, className = '' }) {
  const pct = discountPercent(mrp, price, discount)
  const showMrp = toNumber(mrp) > toNumber(price)
  const sizes = {
    sm: ['text-sm font-bold', 'text-[11px]'],
    md: ['text-base font-bold', 'text-xs'],
    lg: ['font-serif text-3xl font-semibold', 'text-base'],
  }
  const [main, sub] = sizes[size]
  return (
    <div className={`flex flex-wrap items-baseline gap-x-2 gap-y-1 ${className}`}>
      <span className={`${main} text-ink-900`}>{formatPrice(price)}</span>
      {showMrp && (
        <span className={`${sub} text-stone-400 line-through`}>
          <span className="sr-only">Original price </span>
          {formatPrice(mrp)}
        </span>
      )}
      {showBadge && pct > 0 && (
        <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[11px] font-bold text-amber-800">{pct}% OFF</span>
      )}
      {!showBadge && pct > 0 && size !== 'sm' && <span className={`${sub} font-semibold text-emerald-700`}>{pct}% off</span>}
    </div>
  )
}
