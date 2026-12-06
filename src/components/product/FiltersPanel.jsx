import { useState } from 'react'
import { ChevronDown, Layers } from 'lucide-react'
import { DISCOUNT_OPTIONS, PRICE_BRACKETS, RATING_OPTIONS } from '../../utils/constants'
import { Checkbox } from '../forms/Fields'

function Section({ title, children, defaultOpen = true }) {
  const [open, setOpen] = useState(defaultOpen)
  return (
    <div className="border-b border-stone-100 py-4 last:border-0">
      <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} className="flex w-full items-center justify-between text-left">
        <span className="font-serif text-[13px] font-semibold uppercase tracking-[0.16em] text-ink-800">{title}</span>
        <ChevronDown className={`h-4 w-4 text-stone-400 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && <div className="mt-3">{children}</div>}
    </div>
  )
}

/**
 * Sidebar filters. `filters` mirrors the URL params; `onChange(patch)` updates them.
 * `counts` = {categories: {slug: n}, brands: [{slug,name,count}]} from products/facets/.
 */
export default function FiltersPanel({ filters, onChange, tree, categoryCounts, brands, onClear, activeCount }) {
  const selectedBrands = filters.brand ? filters.brand.split(',') : []
  const [minPrice, setMinPrice] = useState(filters.min_price || '')
  const [maxPrice, setMaxPrice] = useState(filters.max_price || '')
  const [priceKey, setPriceKey] = useState(`${filters.min_price}|${filters.max_price}`)
  // Keep the custom range inputs in sync when the URL changes elsewhere (chips, clear all).
  const currentKey = `${filters.min_price}|${filters.max_price}`
  if (priceKey !== currentKey) {
    setPriceKey(currentKey)
    setMinPrice(filters.min_price || '')
    setMaxPrice(filters.max_price || '')
  }

  const toggleBrand = (slug) => {
    const next = selectedBrands.includes(slug) ? selectedBrands.filter((s) => s !== slug) : [...selectedBrands, slug]
    onChange({ brand: next.join(',') })
  }

  const countFor = (node) => {
    let total = categoryCounts[node.slug] || 0
    ;(node.children || []).forEach((child) => {
      total += countFor(child)
    })
    return total
  }

  const radio = (active) =>
    `flex w-full items-center justify-between rounded-md px-2 py-1.5 text-left text-[13px] transition-colors ${
      active ? 'bg-cream-300 font-semibold text-ink-900' : 'text-stone-600 hover:bg-cream-200 hover:text-ink-900'
    }`

  return (
    <div>
      <div className="flex items-center justify-between pb-2">
        <p className="flex items-center gap-2 font-serif text-sm font-semibold uppercase tracking-[0.16em] text-ink-800">
          <Layers className="h-4 w-4 text-brand-600" /> Filters
        </p>
        {activeCount > 0 && (
          <button type="button" onClick={onClear} className="text-xs font-bold text-brand-700 hover:underline">
            Clear all ({activeCount})
          </button>
        )}
      </div>

      <Section title="Collections">
        <button type="button" onClick={() => onChange({ category: '' })} className={`${radio(!filters.category)} mb-1`}>
          <span className="font-bold uppercase tracking-wider">All treasures</span>
        </button>
        <ul className="space-y-0.5">
          {tree.map((cat) => (
            <li key={cat.slug}>
              <button type="button" onClick={() => onChange({ category: cat.slug })} className={radio(filters.category === cat.slug)} aria-pressed={filters.category === cat.slug}>
                <span>{cat.name}</span>
                <span className="text-[11px] text-stone-400">{countFor(cat)}</span>
              </button>
              {cat.children?.length > 0 && (
                <ul className="ml-3 space-y-0.5 border-l border-stone-200 pl-2">
                  {cat.children.map((child) => (
                    <li key={child.slug}>
                      <button type="button" onClick={() => onChange({ category: child.slug })} className={radio(filters.category === child.slug)} aria-pressed={filters.category === child.slug}>
                        <span>{child.name}</span>
                        <span className="text-[11px] text-stone-400">{countFor(child)}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ul>
      </Section>

      {brands.length > 0 && (
        <Section title="Artisan / Brand">
          <div className="max-h-56 space-y-2 overflow-y-auto pr-1">
            {brands.map((b) => (
              <Checkbox
                key={b.slug}
                checked={selectedBrands.includes(b.slug)}
                onChange={() => toggleBrand(b.slug)}
                label={
                  <span className="flex w-full justify-between gap-2 text-[13px]">
                    {b.name} <span className="text-[11px] text-stone-400">{b.count}</span>
                  </span>
                }
              />
            ))}
          </div>
        </Section>
      )}

      <Section title="Price bracket">
        <div className="space-y-2">
          {PRICE_BRACKETS.map((p) => {
            const active = (filters.min_price || '') === p.min && (filters.max_price || '') === p.max
            return (
              <Checkbox
                key={p.id}
                checked={active}
                onChange={() => onChange(active ? { min_price: '', max_price: '' } : { min_price: p.min, max_price: p.max })}
                label={<span className="text-[13px]">{p.label}</span>}
              />
            )
          })}
        </div>
        <form
          className="mt-3 flex items-center gap-2"
          onSubmit={(e) => {
            e.preventDefault()
            onChange({ min_price: minPrice, max_price: maxPrice })
          }}
        >
          <input
            aria-label="Minimum price"
            inputMode="numeric"
            placeholder="Min ₹"
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value.replace(/[^\d]/g, ''))}
            className="h-9 w-full min-w-0 rounded-md border border-stone-300 px-2 text-xs focus:border-brand-500 focus:outline-none"
          />
          <span className="text-stone-400">–</span>
          <input
            aria-label="Maximum price"
            inputMode="numeric"
            placeholder="Max ₹"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value.replace(/[^\d]/g, ''))}
            className="h-9 w-full min-w-0 rounded-md border border-stone-300 px-2 text-xs focus:border-brand-500 focus:outline-none"
          />
          <button type="submit" className="h-9 shrink-0 rounded-md bg-ink-900 px-3 text-xs font-bold text-white hover:bg-ink-700">
            Go
          </button>
        </form>
      </Section>

      <Section title="Customer rating">
        <div className="space-y-1">
          {RATING_OPTIONS.map((r) => {
            const active = String(filters.min_rating) === String(r)
            return (
              <button key={r} type="button" onClick={() => onChange({ min_rating: active ? '' : String(r) })} className={radio(active)} aria-pressed={active}>
                <span>
                  <span className="text-amber-500">{'★'.repeat(r)}</span>
                  <span className="text-stone-300">{'★'.repeat(5 - r)}</span> &nbsp;& up
                </span>
              </button>
            )
          })}
        </div>
      </Section>

      <Section title="Discount">
        <div className="space-y-1">
          {DISCOUNT_OPTIONS.map((d) => {
            const active = String(filters.min_discount) === String(d)
            return (
              <button key={d} type="button" onClick={() => onChange({ min_discount: active ? '' : String(d) })} className={radio(active)} aria-pressed={active}>
                {d}% off or more
              </button>
            )
          })}
        </div>
      </Section>

      <Section title="Dispatch status">
        <Checkbox
          checked={filters.in_stock === 'true'}
          onChange={(e) => onChange({ in_stock: e.target.checked ? 'true' : '' })}
          label={<span className="text-[13px]">Ready to dispatch (in stock)</span>}
        />
      </Section>
    </div>
  )
}
