import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Heart, ShoppingBag } from 'lucide-react'
import { useProductActions } from '../../hooks/useProductActions'
import { discountPercent } from '../../utils/format'
import Price from '../common/Price'
import { RatingInline } from '../common/Rating'
import SmartImage from '../common/SmartImage'
import Spinner from '../common/Spinner'

/**
 * Reusable product tile: image, category/brand, name, rating, price, discount,
 * stock state, wishlist toggle and quick add-to-bag (variant products link to
 * the detail page to choose an option).
 */
export default function ProductCard({ product, priority = false }) {
  const { addToCart, toggleWishlist, isWishlisted, isWishlistPending } = useProductActions()
  const [adding, setAdding] = useState(false)
  const pct = discountPercent(product.mrp, product.selling_price, product.discount_percent)
  const wished = isWishlisted(product.id)
  const href = `/products/${product.slug}`

  const handleAdd = async () => {
    setAdding(true)
    await addToCart(product)
    setAdding(false)
  }

  return (
    <article className="group relative flex flex-col">
      <div className="relative overflow-hidden rounded-sm border border-stone-200/80 bg-cream-200">
        <Link to={href} aria-label={product.name} tabIndex={-1}>
          <SmartImage
            src={product.primary_image}
            alt={product.name}
            label={product.name}
            eager={priority}
            className="aspect-[4/5] w-full"
            imgClassName="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
          />
        </Link>

        <div className="pointer-events-none absolute left-2.5 top-2.5 flex flex-col items-start gap-1.5">
          {pct > 0 && <span className="rounded-sm bg-brand-600 px-1.5 py-0.5 text-[10px] font-bold tracking-wider text-white">{pct}% OFF</span>}
          {product.is_bestseller && <span className="rounded-sm bg-ink-900/85 px-1.5 py-0.5 text-[10px] font-bold tracking-wider text-gold-200">BESTSELLER</span>}
          {!product.is_bestseller && product.is_new_arrival && (
            <span className="rounded-sm bg-white/90 px-1.5 py-0.5 text-[10px] font-bold tracking-wider text-ink-800">NEW</span>
          )}
        </div>

        <button
          type="button"
          onClick={() => toggleWishlist(product)}
          disabled={isWishlistPending(product.id)}
          aria-pressed={wished}
          aria-label={wished ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`}
          className="absolute right-2.5 top-2.5 flex h-8 w-8 items-center justify-center rounded-full bg-white/95 text-stone-700 shadow-sm transition-all hover:scale-110 hover:text-brand-600 disabled:opacity-60"
        >
          <Heart className={`h-4 w-4 ${wished ? 'fill-brand-600 text-brand-600' : ''}`} strokeWidth={1.8} />
        </button>

        {!product.in_stock && (
          <div className="absolute inset-x-0 bottom-0 bg-white/90 py-2 text-center text-[11px] font-bold uppercase tracking-[0.16em] text-stone-600 backdrop-blur-sm">
            Out of stock
          </div>
        )}

        {product.in_stock && (
          <div className="absolute inset-x-2.5 bottom-2.5 translate-y-2 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:translate-y-0 group-focus-within:opacity-100 max-lg:hidden">
            {product.has_variants ? (
              <Link
                to={href}
                className="flex h-10 w-full items-center justify-center gap-2 rounded-md bg-ink-900/90 text-[11px] font-bold uppercase tracking-[0.14em] text-white backdrop-blur hover:bg-ink-900"
              >
                Choose options
              </Link>
            ) : (
              <button
                type="button"
                onClick={handleAdd}
                disabled={adding}
                className="flex h-10 w-full items-center justify-center gap-2 rounded-md bg-ink-900/90 text-[11px] font-bold uppercase tracking-[0.14em] text-white backdrop-blur hover:bg-ink-900 disabled:opacity-70"
              >
                {adding ? <Spinner className="h-4 w-4" /> : <ShoppingBag className="h-4 w-4" />} Add to bag
              </button>
            )}
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col pt-3">
        <div className="flex items-baseline justify-between gap-2">
          <p className="truncate text-[10px] font-bold uppercase tracking-[0.14em] text-stone-600">{product.category?.name}</p>
          {product.brand?.name && <p className="max-w-[45%] truncate text-[10px] tracking-wide text-stone-400">{product.brand.name}</p>}
        </div>
        <h3 className="mt-1 font-serif text-[15px] leading-snug text-ink-800">
          <Link to={href} className="line-clamp-1 transition-colors hover:text-brand-700 focus-visible:underline">
            {product.name}
          </Link>
        </h3>
        <RatingInline rating={product.avg_rating} count={product.rating_count} className="mt-1.5" />
        <div className="mt-auto flex items-end justify-between gap-2 pt-2">
          <Price price={product.selling_price} mrp={product.mrp} discount={product.discount_percent} size="sm" />
          {product.in_stock && !product.has_variants && (
            <button
              type="button"
              onClick={handleAdd}
              disabled={adding}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-stone-300 text-stone-700 transition-colors hover:border-brand-600 hover:bg-brand-600 hover:text-white lg:hidden"
              aria-label={`Add ${product.name} to bag`}
            >
              {adding ? <Spinner className="h-3.5 w-3.5" /> : <ShoppingBag className="h-3.5 w-3.5" />}
            </button>
          )}
        </div>
      </div>
    </article>
  )
}

export function ProductCardSkeleton() {
  return (
    <div aria-hidden="true">
      <div className="skeleton aspect-[4/5] w-full rounded-sm" />
      <div className="skeleton mt-3 h-2.5 w-1/2" />
      <div className="skeleton mt-2 h-4 w-4/5" />
      <div className="skeleton mt-2 h-3 w-2/5" />
      <div className="skeleton mt-3 h-4 w-1/3" />
    </div>
  )
}

export function ProductGrid({ products, loading, skeletonCount = 8, columns = 'grid-cols-2 md:grid-cols-3 lg:grid-cols-4' }) {
  return (
    <div className={`grid gap-x-4 gap-y-9 sm:gap-x-6 ${columns}`}>
      {loading && !products?.length
        ? Array.from({ length: skeletonCount }, (_, i) => <ProductCardSkeleton key={i} />)
        : products.map((product, i) => <ProductCard key={product.id} product={product} priority={i < 4} />)}
    </div>
  )
}
