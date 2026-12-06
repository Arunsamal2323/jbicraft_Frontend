import { useCallback, useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { BadgeCheck, Grid2x2, Grid3x3, HandHeart, Search, SlidersHorizontal, X } from 'lucide-react'
import { getCategory, getProductFacets, getProducts } from '../api/products'
import Breadcrumbs from '../components/common/Breadcrumbs'
import Button from '../components/common/Button'
import Pagination from '../components/common/Pagination'
import SmartImage from '../components/common/SmartImage'
import { EmptyState, ErrorState } from '../components/common/States'
import FiltersPanel from '../components/product/FiltersPanel'
import { ProductGrid } from '../components/product/ProductCard'
import { useAsync } from '../hooks/useAsync'
import { useCatalog } from '../hooks/useCatalog'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { PRICE_BRACKETS, SORT_OPTIONS } from '../utils/constants'
import { formatPrice } from '../utils/format'

const PAGE_SIZE = 12
const FILTER_KEYS = ['search', 'category', 'brand', 'min_price', 'max_price', 'min_rating', 'min_discount', 'in_stock', 'is_featured', 'is_bestseller', 'is_new_arrival']
const FLAG_LABELS = { is_featured: 'Featured', is_bestseller: 'Best sellers', is_new_arrival: 'New arrivals' }

export default function Products() {
  const [params, setParams] = useSearchParams()
  const { tree, bySlug } = useCatalog()
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [dense, setDense] = useState(false)

  const filters = useMemo(() => {
    const f = {}
    FILTER_KEYS.forEach((k) => {
      f[k] = params.get(k) || ''
    })
    f.sort = params.get('sort') || ''
    f.page = Math.max(1, Number.parseInt(params.get('page') || '1', 10) || 1)
    return f
  }, [params])

  const [searchText, setSearchText] = useState(filters.search)
  const [lastSearch, setLastSearch] = useState(filters.search)
  if (lastSearch !== filters.search) {
    setLastSearch(filters.search)
    setSearchText(filters.search)
  }

  const update = useCallback(
    (patch, { resetPage = true } = {}) => {
      setParams(
        (prev) => {
          const next = new URLSearchParams(prev)
          Object.entries(patch).forEach(([k, v]) => {
            if (v === '' || v === null || v === undefined) next.delete(k)
            else next.set(k, String(v))
          })
          if (resetPage && !('page' in patch)) next.delete('page')
          return next
        },
        { replace: false },
      )
    },
    [setParams],
  )

  const query = useMemo(() => {
    const q = { page: filters.page, page_size: PAGE_SIZE, sort: filters.sort || undefined }
    FILTER_KEYS.forEach((k) => {
      if (filters[k]) q[k] = filters[k]
    })
    return q
  }, [filters])

  const products = useAsync(({ signal }) => getProducts(query, { signal }), [JSON.stringify(query)])

  // Facet counts for the sidebar ignore the category/brand being chosen so options don't vanish.
  const facetQuery = useMemo(() => {
    const q = { ...query }
    delete q.page
    delete q.page_size
    delete q.sort
    delete q.brand
    delete q.category
    return q
  }, [query])
  const facets = useAsync(({ signal }) => getProductFacets(facetQuery, { signal }), [JSON.stringify(facetQuery)])
  const category = useAsync(({ signal }) => getCategory(filters.category, { signal }), [filters.category], { enabled: Boolean(filters.category), keepPrevious: false })

  const categoryCounts = useMemo(() => {
    const map = {}
    ;(facets.data?.categories || []).forEach((c) => {
      map[c.slug] = c.count
    })
    return map
  }, [facets.data])

  useEffect(() => {
    if (!drawerOpen) return undefined
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e) => e.key === 'Escape' && setDrawerOpen(false)
    document.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = overflow
      document.removeEventListener('keydown', onKey)
    }
  }, [drawerOpen])

  const activeCategory = filters.category ? category.data || bySlug.get(filters.category) : null
  const title = filters.search ? `Results for “${filters.search}”` : activeCategory?.name || (filters.is_bestseller ? 'Best Sellers' : filters.is_new_arrival ? 'New Arrivals' : filters.min_discount ? 'Heritage Offers' : 'The Master Artisan Vault')
  useDocumentTitle(filters.search ? `Search: ${filters.search}` : activeCategory?.name || 'Shop all')

  const data = products.data
  const results = data?.results || []
  const count = data?.count || 0
  const pageCount = Math.ceil(count / PAGE_SIZE)
  const from = count ? (filters.page - 1) * PAGE_SIZE + 1 : 0
  const to = Math.min(filters.page * PAGE_SIZE, count)

  // Active filter chips
  const chips = []
  if (filters.search) chips.push({ key: 'search', label: `“${filters.search}”`, clear: { search: '' } })
  if (filters.category) chips.push({ key: 'category', label: activeCategory?.name || filters.category, clear: { category: '' } })
  filters.brand
    .split(',')
    .filter(Boolean)
    .forEach((slug) => {
      const name = facets.data?.brands?.find((b) => b.slug === slug)?.name || slug
      chips.push({ key: `brand-${slug}`, label: name, clear: { brand: filters.brand.split(',').filter((s) => s && s !== slug).join(',') } })
    })
  if (filters.min_price || filters.max_price) {
    const bracket = PRICE_BRACKETS.find((p) => p.min === filters.min_price && p.max === filters.max_price)
    chips.push({
      key: 'price',
      label: bracket?.label || `${filters.min_price ? formatPrice(filters.min_price) : '₹0'} – ${filters.max_price ? formatPrice(filters.max_price) : 'Any'}`,
      clear: { min_price: '', max_price: '' },
    })
  }
  if (filters.min_rating) chips.push({ key: 'rating', label: `${filters.min_rating}★ & up`, clear: { min_rating: '' } })
  if (filters.min_discount) chips.push({ key: 'discount', label: `${filters.min_discount}%+ off`, clear: { min_discount: '' } })
  if (filters.in_stock === 'true') chips.push({ key: 'stock', label: 'In stock', clear: { in_stock: '' } })
  Object.entries(FLAG_LABELS).forEach(([k, label]) => filters[k] && chips.push({ key: k, label, clear: { [k]: '' } }))

  const clearAll = () => setParams(filters.sort ? { sort: filters.sort } : {})

  const crumbs = [{ label: 'Home', to: '/' }, { label: 'Shop', to: '/products' }]
  ;(category.data?.breadcrumbs || []).forEach((b) => crumbs.push({ label: b.name, to: `/products?category=${b.slug}` }))
  if (activeCategory) crumbs.push({ label: activeCategory.name })
  else crumbs.push({ label: filters.search ? 'Search' : 'All masterpieces' })

  // Chip strip: top-level collections, or the children of the active branch.
  const stripSource = (() => {
    if (!filters.category) return tree
    const node = bySlug.get(filters.category)
    if (node?.children?.length) return node.children
    const parent = node?.parentSlug ? bySlug.get(node.parentSlug) : null
    return parent?.children?.length ? parent.children : tree
  })()

  const filterPanel = (
    <FiltersPanel
      filters={filters}
      onChange={(patch) => update(patch)}
      tree={tree}
      categoryCounts={categoryCounts}
      brands={facets.data?.brands || []}
      onClear={clearAll}
      activeCount={chips.length}
    />
  )

  return (
    <div>
      <section className="border-b border-stone-200/70 bg-gradient-to-b from-[#fbf3e4] to-cream-50">
        <div className="container-page py-10 sm:py-12">
          <Breadcrumbs items={crumbs} />
          <div className="mt-4 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <span className="pill-badge">
                <HandHeart className="h-3 w-3 text-brand-600" /> Handloom &amp; artisanal guilds
              </span>
              <h1 className="mt-4 text-4xl font-medium leading-tight sm:text-5xl">{title}</h1>
              <p className="mt-3 text-sm leading-relaxed text-stone-600 sm:text-[15px]">
                {activeCategory?.description ||
                  'Explore authentic handcrafted creations sourced directly from generational master artisans and cooperative weaving guilds.'}
              </p>
            </div>
            <div className="hidden gap-3 sm:flex">
              <div className="flex items-center gap-2.5 rounded-lg border border-stone-200 bg-white px-4 py-2.5">
                <BadgeCheck className="h-5 w-5 text-indigo-deep" />
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-ink-800">100% authentic</p>
                  <p className="text-[10px] text-stone-500">Verified origin</p>
                </div>
              </div>
              <div className="flex items-center gap-2.5 rounded-lg border border-stone-200 bg-white px-4 py-2.5">
                <HandHeart className="h-5 w-5 text-indigo-deep" />
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-ink-800">Fair trade</p>
                  <p className="text-[10px] text-stone-500">Direct artisan wage</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {stripSource.length > 0 && (
        <section className="border-b border-stone-100 bg-white">
          <div className="container-page py-5">
            <p className="mb-3 font-serif text-[11px] font-semibold uppercase tracking-[0.2em] text-stone-600">Explore by craft cluster</p>
            <div className="scrollbar-none -mx-4 flex gap-2.5 overflow-x-auto px-4 sm:mx-0 sm:px-0">
              <button
                type="button"
                onClick={() => update({ category: '' })}
                className={`flex shrink-0 items-center gap-2.5 rounded-xl border px-3.5 py-2 text-left transition-all ${
                  !filters.category ? 'border-indigo-deep bg-indigo-deep text-white shadow-md' : 'border-stone-200 bg-cream-100 hover:border-gold-500'
                }`}
              >
                <span className={`flex h-8 w-8 items-center justify-center rounded-full ${!filters.category ? 'bg-white/15' : 'bg-ink-900 text-gold-200'}`}>✦</span>
                <span>
                  <span className="block text-xs font-bold">All heirlooms</span>
                  <span className={`block text-[10px] ${!filters.category ? 'text-white/70' : 'text-stone-500'}`}>{facets.data?.total ?? '…'} treasures</span>
                </span>
              </button>
              {stripSource.map((c) => {
                const active = filters.category === c.slug
                return (
                  <button
                    key={c.slug}
                    type="button"
                    onClick={() => update({ category: c.slug })}
                    className={`flex shrink-0 items-center gap-2.5 rounded-xl border px-3.5 py-2 text-left transition-all ${
                      active ? 'border-indigo-deep bg-indigo-deep text-white shadow-md' : 'border-stone-200 bg-cream-100 hover:border-gold-500'
                    }`}
                  >
                    <SmartImage src={c.image} alt="" label={c.name} className="h-8 w-8 shrink-0 rounded-full" />
                    <span className="text-xs font-semibold">{c.name}</span>
                  </button>
                )
              })}
            </div>
          </div>
        </section>
      )}

      <div className="container-page py-8 sm:py-10">
        <div className="mb-6 flex flex-wrap items-center gap-3 rounded-xl border border-stone-200 bg-white px-4 py-3 shadow-card">
          <p className="text-[13px] text-stone-600" aria-live="polite">
            {products.loading && !data ? (
              'Loading…'
            ) : (
              <>
                Showing <span className="font-bold text-ink-800">{from}–{to}</span> of <span className="font-bold text-ink-800">{count}</span> {count === 1 ? 'piece' : 'pieces'}
              </>
            )}
          </p>
          <form
            role="search"
            onSubmit={(e) => {
              e.preventDefault()
              update({ search: searchText.trim() })
            }}
            className="relative order-last w-full sm:order-none sm:ml-2 sm:w-64"
          >
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-stone-400" />
            <label htmlFor="listing-search" className="sr-only">
              Search within results
            </label>
            <input
              id="listing-search"
              type="search"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder="Search motifs, crafts…"
              className="h-9 w-full rounded-full border border-stone-200 bg-cream-50 pl-8 pr-3 text-xs focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100"
            />
          </form>
          <div className="ml-auto flex items-center gap-2">
            <div className="hidden items-center gap-1 rounded-md border border-stone-200 p-0.5 md:flex" role="group" aria-label="Grid density">
              <button type="button" onClick={() => setDense(false)} aria-pressed={!dense} className={`rounded p-1.5 ${!dense ? 'bg-ink-900 text-white' : 'text-stone-500 hover:text-ink-900'}`} aria-label="Comfortable grid">
                <Grid2x2 className="h-3.5 w-3.5" />
              </button>
              <button type="button" onClick={() => setDense(true)} aria-pressed={dense} className={`rounded p-1.5 ${dense ? 'bg-ink-900 text-white' : 'text-stone-500 hover:text-ink-900'}`} aria-label="Dense grid">
                <Grid3x3 className="h-3.5 w-3.5" />
              </button>
            </div>
            <label htmlFor="sort" className="hidden text-[11px] font-bold uppercase tracking-wider text-stone-500 sm:block">
              Sort
            </label>
            <select
              id="sort"
              value={filters.sort}
              onChange={(e) => update({ sort: e.target.value })}
              className="h-9 rounded-md border border-stone-200 bg-white px-2.5 text-xs font-semibold text-stone-700 focus:border-brand-500 focus:outline-none"
            >
              {SORT_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
            <Button variant="soft" size="sm" className="lg:hidden" onClick={() => setDrawerOpen(true)}>
              <SlidersHorizontal className="h-4 w-4" /> Filters{chips.length ? ` (${chips.length})` : ''}
            </Button>
          </div>
        </div>

        {chips.length > 0 && (
          <div className="mb-6 flex flex-wrap items-center gap-2">
            {chips.map((chip) => (
              <button
                key={chip.key}
                type="button"
                onClick={() => update(chip.clear)}
                className="inline-flex items-center gap-1.5 rounded-full border border-stone-200 bg-cream-100 px-3 py-1 text-xs font-semibold text-stone-700 transition-colors hover:border-red-300 hover:text-red-700"
                aria-label={`Remove filter ${chip.label}`}
              >
                {chip.label} <X className="h-3 w-3" />
              </button>
            ))}
            <button type="button" onClick={clearAll} className="text-xs font-bold text-brand-700 hover:underline">
              Clear all
            </button>
          </div>
        )}

        <div className="grid gap-8 lg:grid-cols-[250px_1fr]">
          <aside className="hidden lg:block">
            <div className="card sticky top-28 max-h-[calc(100vh-8rem)] overflow-y-auto p-5">{filterPanel}</div>
          </aside>

          <div>
            {products.error ? (
              <ErrorState error={products.error} onRetry={products.reload} />
            ) : !products.loading && !results.length ? (
              <EmptyState
                icon={Search}
                title="No pieces match your filters"
                description="Try removing a filter, widening the price range or searching for something else."
                action={
                  chips.length > 0 && (
                    <Button variant="outline" onClick={clearAll}>
                      Clear all filters
                    </Button>
                  )
                }
              />
            ) : (
              <div className={`transition-opacity ${products.loading && results.length ? 'opacity-60' : ''}`} aria-busy={products.loading}>
                <ProductGrid
                  products={results}
                  loading={products.loading}
                  skeletonCount={9}
                  columns={dense ? 'grid-cols-2 sm:grid-cols-3 xl:grid-cols-4' : 'grid-cols-2 sm:grid-cols-2 md:grid-cols-3'}
                />
              </div>
            )}

            {pageCount > 1 && (
              <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-stone-100 pt-6 sm:flex-row">
                <p className="text-xs text-stone-500">
                  Page {filters.page} of {pageCount} ({count} pieces)
                </p>
                <Pagination
                  page={filters.page}
                  pageCount={pageCount}
                  onChange={(p) => {
                    update({ page: p > 1 ? p : '' }, { resetPage: false })
                    window.scrollTo({ top: 0, behavior: 'smooth' })
                  }}
                />
              </div>
            )}
          </div>
        </div>
      </div>

      {drawerOpen && (
        <div className="fixed inset-0 z-[80] lg:hidden" role="dialog" aria-modal="true" aria-label="Filters">
          <div className="absolute inset-0 animate-fade-in bg-black/40" onClick={() => setDrawerOpen(false)} aria-hidden="true" />
          <div className="absolute inset-y-0 left-0 flex w-[88%] max-w-sm animate-slide-in-left flex-col bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-stone-100 px-5 py-4">
              <p className="font-serif text-lg">Refine results</p>
              <button type="button" onClick={() => setDrawerOpen(false)} className="rounded-full p-2 hover:bg-stone-100" aria-label="Close filters">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-5 py-2">{filterPanel}</div>
            <div className="border-t border-stone-100 p-4">
              <Button block variant="dark" onClick={() => setDrawerOpen(false)}>
                Show {count} {count === 1 ? 'piece' : 'pieces'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
