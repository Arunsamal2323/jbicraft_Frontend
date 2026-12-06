import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { BadgeCheck, Heart, PackageCheck, RotateCcw, Share2, ShieldCheck, ShoppingBag, Truck, Zap } from 'lucide-react'
import { getProduct, getProducts } from '../api/products'
import Breadcrumbs from '../components/common/Breadcrumbs'
import Button from '../components/common/Button'
import Price from '../components/common/Price'
import QuantityStepper from '../components/common/QuantityStepper'
import { Stars } from '../components/common/Rating'
import SectionHeading from '../components/common/SectionHeading'
import { EmptyState, ErrorState, Skeleton } from '../components/common/States'
import DeliveryCheck from '../components/product/DeliveryCheck'
import { ProductGrid } from '../components/product/ProductCard'
import ProductGallery from '../components/product/ProductGallery'
import ReviewsSection from '../components/product/ReviewsSection'
import VariantSelector from '../components/product/VariantSelector'
import { useToast } from '../context/ToastContext'
import { useAsync } from '../hooks/useAsync'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { useProductActions } from '../hooks/useProductActions'
import { MAX_QTY_PER_LINE } from '../utils/constants'
import { discountPercent, formatPrice, formatRating, toNumber } from '../utils/format'

function DetailSkeleton() {
  return (
    <div className="container-page grid gap-10 py-10 lg:grid-cols-2">
      <Skeleton className="aspect-[4/5] w-full rounded-lg" />
      <div className="space-y-4">
        <Skeleton className="h-3 w-40" />
        <Skeleton className="h-9 w-4/5" />
        <Skeleton className="h-4 w-48" />
        <Skeleton className="h-24 w-full rounded-xl" />
        <Skeleton className="h-10 w-2/3" />
        <Skeleton className="h-12 w-full" />
      </div>
    </div>
  )
}

function ProductInfoTabs({ product, variant }) {
  const [tab, setTab] = useState('overview')
  const specs = [
    ...(product.specifications || []).map((s) => ({ label: s.attribute, value: s.value })),
    ...(variant?.attributes || []).map((a) => ({ label: a.attribute, value: a.value })),
    { label: 'SKU', value: variant?.sku || product.sku },
    product.brand && { label: 'Artisan / Brand', value: product.brand.name },
    { label: 'Collection', value: product.category?.name },
    toNumber(product.weight) > 0 && { label: 'Weight', value: `${toNumber(variant?.weight || product.weight)} kg` },
    toNumber(product.length) > 0 && { label: 'Dimensions', value: `${toNumber(product.length)} × ${toNumber(product.width)} × ${toNumber(product.height)} cm` },
    product.hsn_code && { label: 'HSN code', value: product.hsn_code },
    { label: 'GST', value: `${toNumber(product.gst_rate)}% (included in price)` },
  ].filter(Boolean)

  const tabs = [
    { id: 'overview', label: 'Overview & story' },
    { id: 'specs', label: 'Specifications' },
    { id: 'care', label: 'Shipping & returns' },
  ]

  return (
    <div>
      <div role="tablist" aria-label="Product information" className="scrollbar-none flex gap-6 overflow-x-auto border-b border-stone-200">
        {tabs.map((t) => (
          <button
            key={t.id}
            id={`tab-${t.id}`}
            type="button"
            role="tab"
            aria-selected={tab === t.id}
            aria-controls={`panel-${t.id}`}
            onClick={() => setTab(t.id)}
            className={`-mb-px shrink-0 border-b-2 pb-3 text-[13px] font-semibold transition-colors ${
              tab === t.id ? 'border-indigo-deep text-indigo-deep' : 'border-transparent text-stone-500 hover:text-ink-800'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>
      <div id={`panel-${tab}`} role="tabpanel" aria-labelledby={`tab-${tab}`} className="pt-5">
        {tab === 'overview' && (
          <div className="space-y-3 text-sm leading-relaxed text-stone-700">
            {product.short_description && <p className="font-medium text-ink-800">{product.short_description}</p>}
            {product.description ? (
              product.description.split(/\n{2,}/).map((para, i) => (
                <p key={i} className="whitespace-pre-line">
                  {para}
                </p>
              ))
            ) : (
              <p className="text-stone-500">No additional description is available for this piece.</p>
            )}
          </div>
        )}
        {tab === 'specs' && (
          <dl className="grid gap-2.5 sm:grid-cols-2">
            {specs.map((s, i) => (
              <div key={`${s.label}-${i}`} className="rounded-lg border border-stone-200 bg-cream-50 px-3.5 py-2.5">
                <dt className="text-[10px] font-bold uppercase tracking-[0.14em] text-stone-500">{s.label}</dt>
                <dd className="mt-0.5 text-sm text-ink-800">{s.value}</dd>
              </div>
            ))}
          </dl>
        )}
        {tab === 'care' && (
          <ul className="space-y-3 text-sm text-stone-700">
            <li className="flex gap-3">
              <Truck className="h-5 w-5 shrink-0 text-brand-600" /> Dispatched securely packed and insured. Use the pincode checker for an exact delivery estimate.
            </li>
            <li className="flex gap-3">
              <RotateCcw className="h-5 w-5 shrink-0 text-brand-600" /> Return requests are accepted on delivered orders within the return window.
            </li>
            <li className="flex gap-3">
              <ShieldCheck className="h-5 w-5 shrink-0 text-brand-600" /> Payments are verified server-side; a GST invoice accompanies every order.
            </li>
          </ul>
        )}
      </div>
    </div>
  )
}

function Related({ product }) {
  const { data, loading } = useAsync(
    ({ signal }) => getProducts({ category: product.category?.slug, page_size: 5, sort: 'popularity' }, { signal }),
    [product.category?.slug],
    { enabled: Boolean(product.category?.slug) },
  )
  const items = (data?.results || []).filter((p) => p.id !== product.id).slice(0, 4)
  if (!loading && !items.length) return null
  return (
    <section className="border-t border-stone-100 bg-cream-100">
      <div className="container-page py-16">
        <SectionHeading align="center" eyebrow="You may also love" title="From the same collection" />
        <ProductGrid products={items} loading={loading} skeletonCount={4} />
      </div>
    </section>
  )
}

function ProductView({ product }) {
  const toast = useToast()
  const { addToCart, toggleWishlist, isWishlisted, isWishlistPending } = useProductActions()
  const variants = useMemo(() => (product.variants || []).filter((v) => v.is_active !== false), [product.variants])
  const [variantId, setVariantId] = useState(() => (variants.find((v) => v.in_stock) || variants[0])?.id || null)
  const [quantity, setQuantity] = useState(1)
  const [busy, setBusy] = useState(null)

  const variant = product.has_variants ? variants.find((v) => v.id === variantId) || null : null
  const source = variant || product
  const available = product.has_variants ? (variant ? variant.available_quantity : 0) : product.available_quantity
  const inStock = product.has_variants ? Boolean(variant?.in_stock) : product.in_stock
  const maxQty = Math.max(1, Math.min(MAX_QTY_PER_LINE, available || 1))
  const qty = Math.min(quantity, maxQty)
  const pct = discountPercent(source.mrp, source.selling_price, source.discount_percent)
  const lowStock = inStock && available > 0 && available <= 5

  const images = useMemo(() => {
    const all = product.images || []
    if (!variant) return all.filter((img) => !img.variant).length ? all.filter((img) => !img.variant) : all
    const own = all.filter((img) => img.variant === variant.id)
    const general = all.filter((img) => !img.variant)
    return own.length ? [...own, ...general] : general.length ? general : all
  }, [product.images, variant])

  const wished = isWishlisted(product.id)

  const act = async (buyNow) => {
    setBusy(buyNow ? 'buy' : 'add')
    await addToCart(product, { variantId: variant?.id || null, quantity: qty, buyNow })
    setBusy(null)
  }

  const share = async () => {
    const url = window.location.href
    try {
      if (navigator.share) await navigator.share({ title: product.name, url })
      else {
        await navigator.clipboard.writeText(url)
        toast.success('Link copied to clipboard.')
      }
    } catch {
      /* user dismissed share sheet */
    }
  }

  const crumbs = [{ label: 'Home', to: '/' }, { label: 'Shop', to: '/products' }]
  ;(product.breadcrumbs || []).forEach((b) => crumbs.push({ label: b.name, to: `/products?category=${b.slug}` }))
  crumbs.push({ label: product.name })

  return (
    <>
      <div className="container-page py-6 sm:py-10">
        <Breadcrumbs items={crumbs} className="mb-6" />
        <div className="grid gap-8 lg:grid-cols-[1.05fr_1fr] lg:gap-14">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <ProductGallery
              images={images}
              name={product.name}
              badges={
                <>
                  {product.is_bestseller && <span className="rounded bg-ink-900/90 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-gold-200">Bestseller</span>}
                  {pct > 0 && <span className="rounded bg-amber-100 px-2 py-1 text-[10px] font-bold text-amber-900">{pct}% OFF</span>}
                </>
              }
            />
          </div>

          <div>
            <p className="flex flex-wrap items-center gap-2 text-[11px] font-bold uppercase tracking-[0.16em]">
              <Link to={`/products?category=${product.category?.slug}`} className="text-indigo-deep hover:underline">
                {product.category?.name}
              </Link>
              <span className="text-stone-300">•</span>
              <span className={inStock ? 'text-emerald-700' : 'text-red-600'}>{inStock ? 'In stock' : 'Out of stock'}</span>
            </p>
            <h1 className="mt-3 text-3xl font-semibold leading-tight sm:text-[2.2rem]">{product.name}</h1>
            <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-stone-500">
              {toNumber(product.avg_rating) > 0 ? (
                <a href="#reviews" className="inline-flex items-center gap-1.5 hover:text-ink-800">
                  <Stars value={product.avg_rating} />
                  <span className="font-semibold text-stone-700">{formatRating(product.avg_rating)}</span>({product.rating_count} reviews)
                </a>
              ) : (
                <a href="#reviews" className="hover:text-ink-800">
                  No reviews yet — be the first
                </a>
              )}
              {product.brand && (
                <>
                  <span aria-hidden="true">·</span>
                  <Link to={`/products?brand=${product.brand.slug}`} className="font-semibold text-stone-700 hover:text-brand-700">
                    by {product.brand.name}
                  </Link>
                </>
              )}
            </div>

            <div className="mt-6 rounded-xl border border-stone-200 bg-white p-5 shadow-card">
              <Price price={source.selling_price} mrp={source.mrp} discount={source.discount_percent} size="lg" showBadge />
              <p className="mt-1.5 text-xs text-stone-500">
                Inclusive of all taxes · {toNumber(product.gst_rate)}% GST included
                {pct > 0 && <> · You save {formatPrice(toNumber(source.mrp) - toNumber(source.selling_price))}</>}
              </p>
            </div>

            {product.has_variants && variants.length > 0 && (
              <div className="mt-6">
                <VariantSelector variants={variants} selectedId={variantId} onSelect={(v) => setVariantId(v.id)} />
              </div>
            )}

            <div className="mt-6">
              <DeliveryCheck orderValue={toNumber(source.selling_price) * qty} />
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-4">
              <QuantityStepper value={qty} onChange={setQuantity} max={maxQty} disabled={!inStock} />
              <p className="text-sm text-stone-600">
                Total <span className="font-bold text-ink-900">{formatPrice(toNumber(source.selling_price) * qty)}</span>
              </p>
              {lowStock && <p className="text-xs font-semibold text-amber-700">Only {available} left — order soon</p>}
            </div>

            <div className="mt-5 grid grid-cols-[1fr_1fr_auto] gap-3">
              <Button variant="outline-indigo" size="lg" onClick={() => act(false)} loading={busy === 'add'} disabled={!inStock || Boolean(busy)}>
                <ShoppingBag className="h-4 w-4" /> Add to bag
              </Button>
              <Button variant="primary" size="lg" onClick={() => act(true)} loading={busy === 'buy'} disabled={!inStock || Boolean(busy)}>
                <Zap className="h-4 w-4" /> Buy now
              </Button>
              <button
                type="button"
                onClick={() => toggleWishlist(product, variant?.id)}
                disabled={isWishlistPending(product.id)}
                aria-pressed={wished}
                aria-label={wished ? 'Remove from wishlist' : 'Add to wishlist'}
                className="flex h-12 w-12 items-center justify-center rounded-lg border border-stone-300 text-stone-600 transition-colors hover:border-brand-500 hover:text-brand-600 disabled:opacity-50"
              >
                <Heart className={`h-5 w-5 ${wished ? 'fill-brand-600 text-brand-600' : ''}`} />
              </button>
            </div>
            {!inStock && (
              <p className="mt-3 text-sm text-red-600">
                {product.has_variants && variant ? 'This option is currently out of stock — try another option or save it to your wishlist.' : 'Currently out of stock. Save it to your wishlist to find it easily later.'}
              </p>
            )}

            <div className="mt-6 grid grid-cols-3 gap-2 text-center text-[11px] text-stone-600">
              <div className="rounded-lg border border-stone-200 bg-cream-50 px-2 py-3">
                <BadgeCheck className="mx-auto mb-1 h-5 w-5 text-indigo-deep" /> Authentic craft
              </div>
              <div className="rounded-lg border border-stone-200 bg-cream-50 px-2 py-3">
                <PackageCheck className="mx-auto mb-1 h-5 w-5 text-indigo-deep" /> Secure packaging
              </div>
              <div className="rounded-lg border border-stone-200 bg-cream-50 px-2 py-3">
                <ShieldCheck className="mx-auto mb-1 h-5 w-5 text-indigo-deep" /> Verified payments
              </div>
            </div>

            <div className="mt-8">
              <ProductInfoTabs product={product} variant={variant} />
            </div>

            <button type="button" onClick={share} className="mt-6 inline-flex items-center gap-2 text-xs font-semibold text-stone-500 hover:text-ink-800">
              <Share2 className="h-4 w-4" /> Share this piece
            </button>
          </div>
        </div>
      </div>

      <div className="container-page border-t border-stone-100 py-14">
        <ReviewsSection product={product} />
      </div>

      <Related product={product} />
    </>
  )
}

export default function ProductDetail() {
  const { slug } = useParams()
  const { data, loading, error, reload } = useAsync(({ signal }) => getProduct(slug, { signal }), [slug], { keepPrevious: false })
  useDocumentTitle(data?.name || (error ? 'Product not found' : 'Loading'))

  if (error) {
    return error.status === 404 ? (
      <div className="container-page">
        <EmptyState
          title="This piece could not be found"
          description="It may have been sold out permanently or moved. Explore our other handcrafted treasures."
          action={<Button to="/products">Browse the collection</Button>}
        />
      </div>
    ) : (
      <div className="container-page">
        <ErrorState error={error} onRetry={reload} />
      </div>
    )
  }
  if (loading || !data) return <DetailSkeleton />
  return <ProductView key={data.id} product={data} />
}
