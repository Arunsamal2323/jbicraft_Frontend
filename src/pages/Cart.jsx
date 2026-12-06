import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AlertTriangle, ArrowRight, Lock, ShoppingBag, Truck } from 'lucide-react'
import { getShippingMethods } from '../api/checkout'
import { useAsync } from '../hooks/useAsync'
import CartLine from '../components/cart/CartLine'
import CartSummary from '../components/cart/CartSummary'
import CouponBox from '../components/cart/CouponBox'
import Button from '../components/common/Button'
import { ConfirmDialog } from '../components/common/Modal'
import { EmptyState, ErrorState, InlineAlert, Skeleton } from '../components/common/States'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import { useToast } from '../context/ToastContext'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { formatPrice, pluralize, toNumber } from '../utils/format'

function CartSkeleton() {
  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
      <div className="card divide-y divide-stone-100 p-5">
        {[0, 1, 2].map((i) => (
          <div key={i} className="flex gap-4 py-4">
            <Skeleton className="h-28 w-24" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-4 w-2/3" />
              <Skeleton className="h-3 w-1/3" />
              <Skeleton className="h-8 w-28" />
            </div>
          </div>
        ))}
      </div>
      <Skeleton className="h-72 w-full rounded-xl" />
    </div>
  )
}

export default function Cart() {
  useDocumentTitle('Shopping bag')
  const { cart, items, status, error, refresh, clear, pending } = useCart()
  const { isAuthenticated } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()
  const [confirmClear, setConfirmClear] = useState(false)

  // Re-price on entry so stock/price changes since the last visit are reflected.
  useEffect(() => {
    refresh().catch(() => {})
  }, [refresh])

  const doClear = async () => {
    try {
      await clear()
      toast.info('Your bag has been cleared.')
      setConfirmClear(false)
    } catch (e) {
      toast.error(e.message)
    }
  }

  // Nudge towards the selected method's free-shipping threshold while a fee applies.
  const methods = useAsync(() => getShippingMethods(), [])
  const method = Array.isArray(methods.data) ? methods.data.find((m) => m.code === cart?.shipping_method) : null
  const orderValue = toNumber(cart?.subtotal) - toNumber(cart?.coupon_discount)
  const gap = method?.free_shipping_threshold ? toNumber(method.free_shipping_threshold) - orderValue : 0
  const freeShippingGap =
    cart && !cart.is_free_shipping && toNumber(cart.shipping_fee) > 0 && gap > 0 ? (
      <InlineAlert tone="info">
        <span className="flex items-center gap-2">
          <Truck className="h-4 w-4 shrink-0 text-brand-600" /> Add {formatPrice(gap)} more to unlock <strong>free delivery</strong>.
        </span>
      </InlineAlert>
    ) : null

  return (
    <div className="bg-cream-100/60">
      <div className="container-page py-8 sm:py-12">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="eyebrow">Atelier bag</p>
            <h1 className="mt-2 text-3xl font-semibold sm:text-4xl">Your shopping bag</h1>
            {cart?.item_count > 0 && <p className="mt-1 text-sm text-stone-500">{pluralize(cart.item_count, 'item')} · {formatPrice(cart.grand_total)}</p>}
          </div>
          {items.length > 0 && (
            <Button variant="ghost" size="sm" className="text-stone-500 hover:text-red-700" onClick={() => setConfirmClear(true)}>
              Clear bag
            </Button>
          )}
        </div>

        {status === 'error' && !cart ? (
          <div className="card">
            <ErrorState error={error} onRetry={() => refresh().catch(() => {})} />
          </div>
        ) : !cart ? (
          <CartSkeleton />
        ) : !items.length ? (
          <div className="card">
            <EmptyState
              icon={ShoppingBag}
              title="Your bag is empty"
              description="Discover handwoven textiles, metal craft and artisan jewellery — every piece made by hand."
              action={
                <>
                  <Button to="/products">Start shopping</Button>
                  <Button to="/wishlist" variant="soft">
                    View wishlist
                  </Button>
                </>
              }
            />
          </div>
        ) : (
          <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
            <div className="space-y-4">
              {cart.has_issues && (
                <InlineAlert tone="warning">
                  <span className="flex items-start gap-2">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" /> Some items need your attention before checkout — adjust quantities or remove unavailable items.
                  </span>
                </InlineAlert>
              )}
              {freeShippingGap}
              <div className="card px-5 sm:px-6">
                <ul className="divide-y divide-stone-100">
                  {items.map((line) => (
                    <CartLine key={line.id} line={line} />
                  ))}
                </ul>
              </div>
            </div>

            <aside className="space-y-4 lg:sticky lg:top-28 lg:self-start">
              <CouponBox />
              <CartSummary cart={cart}>
                <Button block size="lg" onClick={() => navigate('/checkout')} disabled={cart.has_issues || Boolean(pending.add)}>
                  Proceed to checkout <ArrowRight className="h-4 w-4" />
                </Button>
                {!isAuthenticated && (
                  <p className="mt-3 text-center text-[11px] text-stone-500">
                    You&apos;ll be asked to sign in at checkout. Your bag is saved to your account once you sign in.
                  </p>
                )}
                <p className="mt-3 flex items-center justify-center gap-1.5 text-[11px] text-stone-500">
                  <Lock className="h-3 w-3" /> Safe and secure payments · Prices include GST
                </p>
              </CartSummary>
              <Button to="/products" variant="link" className="w-full justify-center text-sm">
                Continue shopping
              </Button>
            </aside>
          </div>
        )}
      </div>

      <ConfirmDialog
        open={confirmClear}
        onClose={() => setConfirmClear(false)}
        onConfirm={doClear}
        loading={Boolean(pending.clear)}
        title="Clear your bag?"
        description="All items will be removed from your shopping bag. This can't be undone."
        confirmLabel="Clear bag"
      />
    </div>
  )
}
