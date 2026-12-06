import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Heart, ShoppingBag, Trash2 } from 'lucide-react'
import Button from '../components/common/Button'
import Price from '../components/common/Price'
import { RatingInline } from '../components/common/Rating'
import SmartImage from '../components/common/SmartImage'
import { EmptyState, ErrorState } from '../components/common/States'
import { ProductCardSkeleton } from '../components/product/ProductCard'
import { AccountHeader } from '../components/layout/AccountLayout'
import { useCart } from '../context/CartContext'
import { useToast } from '../context/ToastContext'
import { useWishlist } from '../context/WishlistContext'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { formatDate, pluralize } from '../utils/format'

function WishlistItem({ item }) {
  const { remove, moveToCart, isPending } = useWishlist()
  const { refresh } = useCart()
  const toast = useToast()
  const [action, setAction] = useState(null)
  const { product } = item
  const needsVariant = product.has_variants && !item.variant
  const busy = isPending(product.id)

  const move = async () => {
    setAction('move')
    try {
      const message = await moveToCart(item, { quantity: 1, variantId: item.variant?.id })
      await refresh().catch(() => {})
      toast.success(message || 'Moved to your bag.')
    } catch (error) {
      toast.error(error.message)
    } finally {
      setAction(null)
    }
  }

  const drop = async () => {
    setAction('remove')
    try {
      await remove(product.id)
      toast.info('Removed from your wishlist.')
    } catch (error) {
      toast.error(error.message)
    } finally {
      setAction(null)
    }
  }

  return (
    <li className="card flex flex-col overflow-hidden">
      <Link to={`/products/${product.slug}`} className="relative block">
        <SmartImage src={product.primary_image} alt={product.name} label={product.name} className="aspect-[4/5] w-full" />
        {!product.in_stock && <span className="absolute inset-x-0 bottom-0 bg-white/90 py-1.5 text-center text-[11px] font-bold uppercase tracking-wider text-stone-600">Out of stock</span>}
      </Link>
      <div className="flex flex-1 flex-col p-4">
        <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-stone-500">{product.category?.name}</p>
        <Link to={`/products/${product.slug}`} className="mt-1 line-clamp-2 font-serif text-[15px] leading-snug text-ink-800 hover:text-brand-700">
          {product.name}
        </Link>
        {item.variant && <p className="mt-1 text-xs text-stone-500">Option: {item.variant.name}</p>}
        <RatingInline rating={product.avg_rating} count={product.rating_count} className="mt-1.5" />
        <Price price={product.selling_price} mrp={product.mrp} discount={product.discount_percent} size="sm" className="mt-2" />
        <p className="mt-1 text-[11px] text-stone-400">Saved {formatDate(item.created_at)}</p>
        <div className="mt-auto flex gap-2 pt-4">
          {needsVariant ? (
            <Button to={`/products/${product.slug}`} size="sm" variant="dark" block>
              Choose option
            </Button>
          ) : (
            <Button size="sm" variant="dark" block onClick={move} loading={action === 'move'} disabled={!product.in_stock || busy}>
              <ShoppingBag className="h-3.5 w-3.5" /> Move to bag
            </Button>
          )}
          <Button size="icon" variant="soft" className="h-9 w-9 shrink-0" onClick={drop} disabled={busy} aria-label={`Remove ${product.name} from wishlist`}>
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </li>
  )
}

export default function Wishlist() {
  useDocumentTitle('Wishlist')
  const { items, status, error, refresh } = useWishlist()

  return (
    <div>
      <AccountHeader title="My wishlist" description={items.length ? `${pluralize(items.length, 'treasure')} saved for later` : undefined} />
      {status === 'error' ? (
        <ErrorState error={error} onRetry={refresh} />
      ) : status !== 'ready' && !items.length ? (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <ProductCardSkeleton key={i} />
          ))}
        </div>
      ) : !items.length ? (
        <div className="card">
          <EmptyState
            icon={Heart}
            title="Your wishlist is empty"
            description="Tap the heart on any piece to save it here for later."
            action={<Button to="/products">Discover treasures</Button>}
          />
        </div>
      ) : (
        <ul className="grid grid-cols-2 gap-4 md:grid-cols-3">
          {items.map((item) => (
            <WishlistItem key={item.id} item={item} />
          ))}
        </ul>
      )}
    </div>
  )
}
