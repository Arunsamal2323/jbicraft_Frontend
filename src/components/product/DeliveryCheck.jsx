import { useState } from 'react'
import { MapPin, Truck } from 'lucide-react'
import { estimateShipping } from '../../api/checkout'
import { deliveryWindow, formatPrice } from '../../utils/format'
import { INDIAN_PINCODE_RE } from '../../utils/validators'
import Spinner from '../common/Spinner'

/** Pincode delivery estimate via POST shipping/estimate/. */
export default function DeliveryCheck({ orderValue }) {
  const [pincode, setPincode] = useState('')
  const [state, setState] = useState({ loading: false, result: null, error: null })

  const check = async (e) => {
    e.preventDefault()
    if (!INDIAN_PINCODE_RE.test(pincode)) {
      setState({ loading: false, result: null, error: 'Enter a valid 6-digit pincode.' })
      return
    }
    setState({ loading: true, result: null, error: null })
    try {
      const { data } = await estimateShipping({ pincode, order_value: orderValue })
      setState({ loading: false, result: data, error: null })
    } catch (error) {
      setState({ loading: false, result: null, error: error.message })
    }
  }

  const { result } = state
  return (
    <div className="rounded-xl border border-stone-200 bg-white p-4">
      <p className="flex items-center gap-2 text-sm font-semibold text-ink-800">
        <MapPin className="h-4 w-4 text-brand-600" /> Check delivery
      </p>
      <form onSubmit={check} className="mt-3 flex gap-2" noValidate>
        <label htmlFor="pincode-check" className="sr-only">
          Delivery pincode
        </label>
        <input
          id="pincode-check"
          inputMode="numeric"
          maxLength={6}
          value={pincode}
          onChange={(e) => setPincode(e.target.value.replace(/\D/g, ''))}
          placeholder="Enter 6-digit pincode"
          className="h-10 flex-1 rounded-lg border border-stone-300 bg-cream-50 px-3 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100"
        />
        <button
          type="submit"
          disabled={state.loading}
          className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-600 px-4 text-xs font-bold uppercase tracking-wider text-white transition-colors hover:bg-brand-700 disabled:opacity-60"
        >
          {state.loading && <Spinner className="h-3.5 w-3.5" />} Check
        </button>
      </form>
      {state.error && (
        <p className="mt-2 text-xs font-medium text-red-600" role="alert">
          {state.error}
        </p>
      )}
      {result && (
        <div className="mt-3 space-y-1 text-xs text-stone-600" role="status">
          <p className="flex items-center gap-1.5 font-semibold text-emerald-700">
            <Truck className="h-3.5 w-3.5" /> Delivery by {deliveryWindow(result.estimated_delivery_from, result.estimated_delivery_to)}
          </p>
          <p>
            {result.is_free ? (
              <span className="font-semibold text-emerald-700">Free delivery</span>
            ) : (
              <>Shipping {formatPrice(result.fee)}</>
            )}
            {result.free_shipping_threshold && !result.is_free && <> · Free above {formatPrice(result.free_shipping_threshold)}</>}
          </p>
          {result.serviceable === false && <p className="font-semibold text-red-600">Sorry, we do not deliver to this pincode yet.</p>}
        </div>
      )}
    </div>
  )
}
