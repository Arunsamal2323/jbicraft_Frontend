import { Truck } from 'lucide-react'
import { deliveryWindow, formatPrice, pluralize, toNumber } from '../../utils/format'

/** Server-computed price breakdown (cart & checkout). */
export default function CartSummary({ cart, title = 'Price details', children, shippingLabel }) {
  if (!cart) return null
  const productDiscount = toNumber(cart.product_discount)
  const couponDiscount = toNumber(cart.coupon_discount)
  const savings = productDiscount + couponDiscount
  const freeShipping = cart.is_free_shipping || toNumber(cart.shipping_fee) === 0

  const row = 'flex items-center justify-between gap-4 text-sm'
  return (
    <div className="card p-5 sm:p-6">
      <h2 className="text-[11px] font-bold uppercase tracking-[0.18em] text-stone-500">{title}</h2>
      <dl className="mt-4 space-y-3">
        <div className={row}>
          <dt className="text-stone-600">Price ({pluralize(cart.item_count, 'item')})</dt>
          <dd className="font-medium text-ink-800">{formatPrice(cart.mrp_total)}</dd>
        </div>
        {productDiscount > 0 && (
          <div className={row}>
            <dt className="text-stone-600">Discount on MRP</dt>
            <dd className="font-medium text-emerald-700">− {formatPrice(productDiscount)}</dd>
          </div>
        )}
        {couponDiscount > 0 && (
          <div className={row}>
            <dt className="text-stone-600">
              Coupon <span className="rounded bg-emerald-50 px-1.5 py-0.5 text-[11px] font-bold text-emerald-700">{cart.coupon_code}</span>
            </dt>
            <dd className="font-medium text-emerald-700">− {formatPrice(couponDiscount)}</dd>
          </div>
        )}
        <div className={row}>
          <dt className="text-stone-600">{shippingLabel || 'Delivery charges'}</dt>
          <dd className={`font-medium ${freeShipping ? 'text-emerald-700' : 'text-ink-800'}`}>{freeShipping ? 'FREE' : formatPrice(cart.shipping_fee)}</dd>
        </div>
        <div className="flex items-center justify-between gap-4 border-t border-dashed border-stone-200 pt-3">
          <dt className="text-base font-bold text-ink-900">Total amount</dt>
          <dd className="text-lg font-bold text-ink-900">{formatPrice(cart.grand_total)}</dd>
        </div>
        <p className="text-right text-[11px] text-stone-500">Includes GST of {formatPrice(cart.tax_total)}</p>
      </dl>
      {savings > 0 && (
        <p className="mt-4 rounded-lg bg-emerald-50 px-3 py-2 text-center text-xs font-semibold text-emerald-800">
          You save {formatPrice(savings)} on this order
        </p>
      )}
      {(cart.estimated_delivery_from || cart.estimated_delivery_to) && (
        <p className="mt-3 flex items-center gap-2 text-xs text-stone-600">
          <Truck className="h-4 w-4 text-brand-600" /> Estimated delivery {deliveryWindow(cart.estimated_delivery_from, cart.estimated_delivery_to)}
        </p>
      )}
      {children && <div className="mt-5">{children}</div>}
    </div>
  )
}
