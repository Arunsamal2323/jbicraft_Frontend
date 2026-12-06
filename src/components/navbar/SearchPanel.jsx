import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight, Search, X } from 'lucide-react'
import { getProducts } from '../../api/products'
import { useAsync } from '../../hooks/useAsync'
import { useCatalog } from '../../hooks/useCatalog'
import { useDebounce } from '../../hooks/useDebounce'
import { formatPrice } from '../../utils/format'
import SmartImage from '../common/SmartImage'
import Spinner from '../common/Spinner'

/** Full-width search overlay with debounced live product suggestions. */
export default function SearchPanel({ open, onClose }) {
  const navigate = useNavigate()
  const inputRef = useRef(null)
  const [query, setQuery] = useState('')
  const debounced = useDebounce(query.trim(), 250)
  const { tree } = useCatalog()

  const suggestions = useAsync(
    ({ signal }) => getProducts({ search: debounced, page_size: 6 }, { signal }),
    [debounced],
    { enabled: open && debounced.length >= 2, keepPrevious: false },
  )

  useEffect(() => {
    if (!open) return undefined
    const id = window.setTimeout(() => inputRef.current?.focus(), 30)
    const onKey = (e) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    return () => {
      window.clearTimeout(id)
      document.removeEventListener('keydown', onKey)
    }
  }, [open, onClose])

  if (!open) return null

  const submit = (e) => {
    e.preventDefault()
    const q = query.trim()
    navigate(q ? `/products?search=${encodeURIComponent(q)}` : '/products')
    setQuery('')
    onClose()
  }

  const results = debounced.length >= 2 ? suggestions.data?.results || [] : []

  return (
    <div className="fixed inset-0 z-[70]" role="dialog" aria-modal="true" aria-label="Search products">
      <div className="absolute inset-0 animate-fade-in bg-black/40" onClick={onClose} aria-hidden="true" />
      <div className="relative animate-slide-up border-b border-stone-200 bg-white shadow-lift">
        <div className="container-page py-5 sm:py-7">
          <form onSubmit={submit} role="search" className="flex items-center gap-3 border-b-2 border-ink-800 pb-2">
            <Search className="h-5 w-5 shrink-0 text-stone-500" aria-hidden="true" />
            <label htmlFor="site-search" className="sr-only">
              Search products
            </label>
            <input
              ref={inputRef}
              id="site-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search handlooms, brass, jewellery, crafts…"
              autoComplete="off"
              className="min-w-0 flex-1 bg-transparent py-2 font-serif text-lg text-ink-800 placeholder:text-stone-400 focus:outline-none sm:text-2xl"
            />
            {suggestions.loading && <Spinner className="h-4 w-4 text-brand-600" />}
            <button type="button" onClick={onClose} className="rounded-full p-2 text-stone-500 hover:bg-stone-100 hover:text-stone-800" aria-label="Close search">
              <X className="h-5 w-5" />
            </button>
          </form>

          <div className="mt-5 max-h-[60vh] overflow-y-auto">
            {results.length > 0 ? (
              <ul className="grid gap-2 sm:grid-cols-2">
                {results.map((p) => (
                  <li key={p.id}>
                    <Link
                      to={`/products/${p.slug}`}
                      onClick={onClose}
                      className="flex items-center gap-3 rounded-lg p-2 transition-colors hover:bg-cream-200"
                    >
                      <SmartImage src={p.primary_image} alt="" label={p.name} className="h-14 w-12 shrink-0 rounded" />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-semibold text-ink-800">{p.name}</span>
                        <span className="block truncate text-xs text-stone-500">{p.category?.name}</span>
                      </span>
                      <span className="text-sm font-bold text-ink-900">{formatPrice(p.selling_price)}</span>
                    </Link>
                  </li>
                ))}
                <li className="sm:col-span-2">
                  <button type="button" onClick={submit} className="mt-1 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-brand-700 hover:text-brand-800">
                    See all results for “{query.trim()}” <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </li>
              </ul>
            ) : debounced.length >= 2 && !suggestions.loading ? (
              <p className="py-4 text-sm text-stone-500">No matches for “{debounced}”. Try a different word or browse a collection below.</p>
            ) : null}

            {results.length === 0 && tree.length > 0 && (
              <div className="mt-2">
                <p className="mb-3 text-[11px] font-bold uppercase tracking-[0.16em] text-stone-500">Popular collections</p>
                <div className="flex flex-wrap gap-2">
                  {tree.map((c) => (
                    <Link
                      key={c.slug}
                      to={`/products?category=${c.slug}`}
                      onClick={onClose}
                      className="rounded-full border border-stone-200 bg-cream-100 px-4 py-1.5 text-xs font-semibold text-stone-700 transition-colors hover:border-gold-500 hover:bg-cream-300"
                    >
                      {c.name}
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
