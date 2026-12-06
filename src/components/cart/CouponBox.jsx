import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { CheckCircle2, TicketPercent, X } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useCart } from '../../context/CartContext'
import { useToast } from '../../context/ToastContext'
import { formatPrice } from '../../utils/format'
import Spinner from '../common/Spinner'

/** Apply/remove a cart coupon. Validation and discount maths are server-side. */
export default function CouponBox() {
  const { cart, applyCoupon, removeCoupon, pending } = useCart()
  const { isAuthenticated } = useAuth()
  const location = useLocation()
  const toast = useToast()
  const [code, setCode] = useState('')
  const [error, setError] = useState(null)
  const busy = Boolean(pending.coupon)

  const apply = async (e) => {
    e.preventDefault()
    const value = code.trim()
    if (!value) {
      setError('Enter a coupon code.')
      return
    }
    setError(null)
    try {
      const { cart: next } = await applyCoupon(value)
      setCode('')
      if (next?.coupon_error) setError(next.coupon_error)
      else toast.success(`Coupon applied — you saved ${formatPrice(next?.coupon_discount)}.`)
    } catch (err) {
      setError(err.fieldErrors?.code || err.message)
    }
  }

  const remove = async () => {
    try {
      await removeCoupon()
      setError(null)
      toast.info('Coupon removed.')
    } catch (err) {
      toast.error(err.message)
    }
  }

  return (
    <div className="card p-5">
      <p className="flex items-center gap-2 text-sm font-semibold text-ink-800">
        <TicketPercent className="h-4 w-4 text-brand-600" /> Coupons &amp; offers
      </p>
      {!isAuthenticated ? (
        <p className="mt-3 text-sm text-stone-600">
          <Link to="/login" state={{ from: location.pathname }} className="font-semibold text-brand-700 underline-offset-2 hover:underline">
            Sign in
          </Link>{' '}
          to apply a coupon — your bag will be kept.
        </p>
      ) : cart?.coupon_code ? (
        <div className={`mt-3 flex items-center justify-between gap-3 rounded-lg border px-3 py-2.5 ${cart.coupon_error ? 'border-amber-200 bg-amber-50' : 'border-emerald-200 bg-emerald-50'}`}>
          <div className="min-w-0 text-sm">
            <p className="flex items-center gap-1.5 font-bold text-ink-800">
              {!cart.coupon_error && <CheckCircle2 className="h-4 w-4 text-emerald-600" />} {cart.coupon_code}
            </p>
            <p className={`text-xs ${cart.coupon_error ? 'text-amber-800' : 'text-emerald-700'}`}>
              {cart.coupon_error || `You save ${formatPrice(cart.coupon_discount)}`}
            </p>
          </div>
          <button
            type="button"
            onClick={remove}
            disabled={busy}
            className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-bold text-stone-600 hover:bg-white hover:text-red-700 disabled:opacity-50"
            aria-label="Remove coupon"
          >
            {busy ? <Spinner className="h-3.5 w-3.5" /> : <X className="h-3.5 w-3.5" />} Remove
          </button>
        </div>
      ) : (
        <form onSubmit={apply} className="mt-3" noValidate>
          <div className="flex gap-2">
            <label htmlFor="coupon-code" className="sr-only">
              Coupon code
            </label>
            <input
              id="coupon-code"
              value={code}
              onChange={(e) => {
                setCode(e.target.value.toUpperCase().replace(/\s/g, ''))
                setError(null)
              }}
              placeholder="Enter coupon code"
              maxLength={32}
              aria-invalid={Boolean(error) || undefined}
              className={`h-10 min-w-0 flex-1 rounded-lg border bg-cream-50 px-3 text-sm font-semibold uppercase tracking-wider placeholder:font-normal placeholder:normal-case placeholder:tracking-normal focus:outline-none focus:ring-2 ${
                error ? 'border-red-400 focus:ring-red-100' : 'border-stone-300 focus:border-brand-500 focus:ring-brand-100'
              }`}
            />
            <button
              type="submit"
              disabled={busy}
              className="inline-flex h-10 items-center gap-2 rounded-lg border-2 border-ink-800 px-4 text-xs font-bold uppercase tracking-wider text-ink-800 transition-colors hover:bg-ink-900 hover:text-white disabled:opacity-50"
            >
              {busy && <Spinner className="h-3.5 w-3.5" />} Apply
            </button>
          </div>
          {error && (
            <p className="mt-2 text-xs font-medium text-red-600" role="alert">
              {error}
            </p>
          )}
        </form>
      )}
    </div>
  )
}
