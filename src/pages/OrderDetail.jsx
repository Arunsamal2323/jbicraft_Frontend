import { useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Check, CheckCircle2, Clock, CreditCard, ExternalLink, MapPin, PackageX, Receipt, Truck, XCircle } from 'lucide-react'
import { getPaymentProviders } from '../api/checkout'
import { cancelOrder, getOrder } from '../api/orders'
import { initiatePayment } from '../api/payments'
import Button from '../components/common/Button'
import Modal from '../components/common/Modal'
import SmartImage from '../components/common/SmartImage'
import { EmptyState, ErrorState, InlineAlert, Skeleton } from '../components/common/States'
import StatusBadge from '../components/common/StatusBadge'
import AddressCard from '../components/checkout/AddressCard'
import { SelectField, TextArea } from '../components/forms/Fields'
import { useToast } from '../context/ToastContext'
import { useAsync } from '../hooks/useAsync'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { ORDER_PROGRESS, ORDER_STATUS, PAYMENT_PROVIDERS } from '../utils/constants'
import { formatDate, formatDateTime, formatPrice, humanize, toNumber } from '../utils/format'
import { startGatewayPayment } from '../utils/paymentGateways'

const CANCEL_REASONS = ['Ordered by mistake', 'Found a better price', 'Delivery is taking too long', 'Want to change items or address', 'Other']

function ProgressTracker({ order }) {
  const index = ORDER_PROGRESS.indexOf(order.status)
  if (index === -1) return null
  return (
    <ol className="flex items-start overflow-x-auto pb-1" aria-label="Order progress">
      {ORDER_PROGRESS.map((step, i) => {
        const done = i < index || order.status === 'DELIVERED'
        const current = i === index && order.status !== 'DELIVERED'
        return (
          <li key={step} className="flex min-w-[84px] flex-1 flex-col items-center text-center">
            <div className="flex w-full items-center">
              <span className={`h-0.5 flex-1 ${i === 0 ? 'opacity-0' : done || current ? 'bg-emerald-500' : 'bg-stone-200'}`} />
              <span
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 ${
                  done ? 'border-emerald-500 bg-emerald-500 text-white' : current ? 'border-indigo-deep bg-white text-indigo-deep' : 'border-stone-200 bg-white text-stone-300'
                }`}
              >
                {done ? <Check className="h-3.5 w-3.5" /> : <span className="h-2 w-2 rounded-full bg-current" />}
              </span>
              <span className={`h-0.5 flex-1 ${i === ORDER_PROGRESS.length - 1 ? 'opacity-0' : done ? 'bg-emerald-500' : 'bg-stone-200'}`} />
            </div>
            <span className={`mt-2 px-1 text-[10px] font-semibold leading-tight sm:text-[11px] ${current ? 'text-indigo-deep' : done ? 'text-ink-800' : 'text-stone-400'}`}>
              {ORDER_STATUS[step].label}
            </span>
          </li>
        )
      })}
    </ol>
  )
}

function PayNow({ order, onDone }) {
  const toast = useToast()
  const { data } = useAsync(() => getPaymentProviders(), [])
  const providers = (data?.providers || []).filter((p) => p !== 'COD') // COD needs no online payment
  const [provider, setProvider] = useState('')
  const [busy, setBusy] = useState(false)
  const chosen = providers.includes(provider) ? provider : providers[0]

  const pay = async () => {
    setBusy(true)
    try {
      const { data: payment } = await initiatePayment(order.id, chosen)
      const result = await startGatewayPayment(payment)
      if (result.status === 'redirected') return
      if (result.status === 'success') toast.success('Payment received — your order is confirmed!')
      else if (result.status === 'dismissed') toast.info('Payment was not completed.')
      else toast.error(result.error?.message || 'Payment failed. Please try again.')
      onDone()
    } catch (error) {
      toast.error(error.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="rounded-xl border border-amber-200 bg-amber-50 p-5">
      <p className="flex items-center gap-2 font-semibold text-amber-900">
        <Clock className="h-4 w-4" /> Payment pending
      </p>
      <p className="mt-1 text-sm text-amber-900/80">
        Complete payment to confirm this order
        {order.payment_expires_at && <> before <strong>{formatDateTime(order.payment_expires_at)}</strong></>}. Unpaid orders are cancelled automatically and the stock released.
      </p>
      {providers.length ? (
        <div className="mt-4 flex flex-wrap items-end gap-3">
          {providers.length > 1 && (
            <SelectField
              label="Pay with"
              className="w-48"
              value={chosen}
              onChange={(e) => setProvider(e.target.value)}
              options={providers.map((p) => ({ value: p, label: PAYMENT_PROVIDERS[p]?.label || p }))}
            />
          )}
          <Button onClick={pay} loading={busy}>
            <CreditCard className="h-4 w-4" /> Pay {formatPrice(order.total)}
          </Button>
        </div>
      ) : (
        <p className="mt-3 text-xs font-semibold text-amber-900">Online payment is temporarily unavailable. Please check back shortly.</p>
      )}
    </div>
  )
}

function CancelModal({ order, open, onClose, onCancelled }) {
  const toast = useToast()
  const [reason, setReason] = useState(CANCEL_REASONS[0])
  const [details, setDetails] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)

  const confirm = async () => {
    setBusy(true)
    setError(null)
    try {
      const text = reason === 'Other' ? details.trim() || 'Other' : details.trim() ? `${reason}: ${details.trim()}` : reason
      const { data } = await cancelOrder(order.id, text.slice(0, 255))
      toast.success(order.payment_status === 'PAID' ? 'Order cancelled. Your refund has been initiated.' : 'Order cancelled.')
      onCancelled(data)
    } catch (e) {
      setError(e.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <Modal
      open={open}
      onClose={busy ? undefined : onClose}
      title={`Cancel order #${order.order_number}?`}
      footer={
        <>
          <Button variant="soft" onClick={onClose} disabled={busy}>
            Keep order
          </Button>
          <Button variant="danger" onClick={confirm} loading={busy}>
            Cancel order
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        {error && <InlineAlert>{error}</InlineAlert>}
        {order.payment_status === 'PAID' && <InlineAlert tone="info">You have paid for this order. A refund of {formatPrice(order.total)} will be issued to the original payment method.</InlineAlert>}
        <SelectField label="Reason for cancellation" value={reason} onChange={(e) => setReason(e.target.value)} options={CANCEL_REASONS} />
        <TextArea label="Anything else? (optional)" rows={3} maxLength={200} value={details} onChange={(e) => setDetails(e.target.value)} />
      </div>
    </Modal>
  )
}

export default function OrderDetail() {
  const { id } = useParams()
  const location = useLocation()
  const navigate = useNavigate()
  const { data: order, loading, error, reload, setData } = useAsync(() => getOrder(id), [id])
  const [cancelOpen, setCancelOpen] = useState(false)
  const [notice] = useState(location.state || null)
  useDocumentTitle(order ? `Order #${order.order_number}` : 'Order')

  if (error) {
    return error.status === 404 ? (
      <div className="card">
        <EmptyState title="Order not found" description="We couldn't find this order in your account." action={<Button to="/orders">Back to orders</Button>} />
      </div>
    ) : (
      <ErrorState error={error} onRetry={reload} />
    )
  }
  if (loading && !order) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-60" />
        <Skeleton className="h-28 w-full rounded-xl" />
        <Skeleton className="h-64 w-full rounded-xl" />
      </div>
    )
  }

  const discount = toNumber(order.discount)
  const coupon = toNumber(order.coupon_discount)
  const refunded = toNumber(order.refunded_amount)
  const cancelled = order.status === 'CANCELLED'

  return (
    <div className="space-y-5">
      <button type="button" onClick={() => navigate('/orders')} className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-500 hover:text-ink-800">
        <ArrowLeft className="h-3.5 w-3.5" /> All orders
      </button>

      {notice?.placed && (
        <div className={`rounded-xl border p-5 ${notice.paid || order.payment_status === 'PAID' ? 'border-emerald-200 bg-emerald-50' : 'border-gold-500/40 bg-cream-200'}`} role="status">
          <p className="flex items-center gap-2 font-serif text-xl text-ink-800">
            <CheckCircle2 className="h-6 w-6 text-emerald-600" /> {notice.paid || order.payment_status === 'PAID' ? 'Thank you! Your order is confirmed.' : 'Your order has been placed.'}
          </p>
          <p className="mt-1 text-sm text-stone-600">
            Order <strong>#{order.order_number}</strong>
            {order.contact_email && <> · A confirmation will be sent to {order.contact_email}</>}
          </p>
          {notice.paymentNotice && !(notice.paid || order.payment_status === 'PAID') && <p className="mt-2 text-sm text-amber-800">{notice.paymentNotice}</p>}
        </div>
      )}

      <div className="card p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold">Order #{order.order_number}</h1>
            <p className="mt-1 text-sm text-stone-500">Placed on {formatDateTime(order.created_at)}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <StatusBadge status={order.status} />
            {!(cancelled && order.payment_status === 'PENDING') && <StatusBadge status={order.payment_status} kind="payment" />}
          </div>
        </div>
        {!cancelled && <div className="mt-6"><ProgressTracker order={order} /></div>}
        {cancelled && (
          <InlineAlert tone="error" className="mt-5">
            <span className="flex items-start gap-2">
              <XCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>
                Cancelled {order.cancelled_at && `on ${formatDateTime(order.cancelled_at)}`}
                {order.cancellation_reason && <> — {order.cancellation_reason}</>}
              </span>
            </span>
          </InlineAlert>
        )}
        {order.estimated_delivery_date && !cancelled && order.status !== 'DELIVERED' && (
          <p className="mt-5 flex items-center gap-2 text-sm text-stone-600">
            <Truck className="h-4 w-4 text-brand-600" /> Estimated delivery by <strong>{formatDate(order.estimated_delivery_date)}</strong>
          </p>
        )}
        {order.delivered_at && <p className="mt-4 text-sm font-semibold text-emerald-700">Delivered on {formatDateTime(order.delivered_at)}</p>}
      </div>

      {order.can_pay && <PayNow order={order} onDone={reload} />}

      <div className="grid gap-5 lg:grid-cols-[1fr_340px]">
        <div className="space-y-5">
          <section className="card p-5 sm:p-6" aria-labelledby="items-heading">
            <h2 id="items-heading" className="font-sans text-sm font-bold uppercase tracking-[0.14em] text-stone-500">
              Items
            </h2>
            <ul className="mt-3 divide-y divide-stone-100">
              {order.items.map((item) => (
                <li key={item.id} className="flex gap-4 py-4">
                  <SmartImage src={item.image} alt="" label={item.product_name} className="h-20 w-16 shrink-0 rounded border border-stone-200" />
                  <div className="min-w-0 flex-1">
                    {item.product ? (
                      <Link to={`/products/${item.product}`} className="font-serif text-[15px] text-ink-800 hover:text-brand-700">
                        {item.product_name}
                      </Link>
                    ) : (
                      <p className="font-serif text-[15px] text-ink-800">{item.product_name}</p>
                    )}
                    {item.variant_name && <p className="text-xs text-stone-500">{item.variant_name}</p>}
                    <p className="mt-1 text-xs text-stone-500">
                      {formatPrice(item.unit_price)} × {item.quantity}
                      {toNumber(item.unit_mrp) > toNumber(item.unit_price) && <span className="ml-1 line-through">{formatPrice(item.unit_mrp)}</span>}
                    </p>
                    {item.returned_quantity > 0 && <p className="text-xs font-semibold text-stone-600">{item.returned_quantity} returned</p>}
                    {order.status === 'DELIVERED' && item.product && (
                      <Link to={`/products/${item.product}#reviews`} className="mt-1 inline-block text-xs font-semibold text-brand-700 hover:underline">
                        Rate &amp; review
                      </Link>
                    )}
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-ink-900">{formatPrice(item.total)}</p>
                    {toNumber(item.coupon_discount) > 0 && <p className="text-[11px] text-emerald-700">−{formatPrice(item.coupon_discount)} coupon</p>}
                  </div>
                </li>
              ))}
            </ul>
          </section>

          {order.shipments?.length > 0 && (
            <section className="card p-5 sm:p-6" aria-labelledby="ship-heading">
              <h2 id="ship-heading" className="font-sans text-sm font-bold uppercase tracking-[0.14em] text-stone-500">
                Shipment tracking
              </h2>
              <ul className="mt-3 space-y-3">
                {order.shipments.map((s) => (
                  <li key={s.id} className="rounded-lg border border-stone-200 p-4 text-sm">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="font-semibold text-ink-800">
                        {s.courier_name || 'Courier'} · {s.tracking_number}
                      </p>
                      <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-bold text-indigo-800">{humanize(s.status)}</span>
                    </div>
                    <p className="mt-1 text-xs text-stone-500">
                      {s.shipped_at && <>Shipped {formatDate(s.shipped_at)} · </>}
                      {s.delivered_at ? <>Delivered {formatDate(s.delivered_at)}</> : s.estimated_delivery_date && <>Expected {formatDate(s.estimated_delivery_date)}</>}
                    </p>
                    {s.tracking_url && (
                      <a href={s.tracking_url} target="_blank" rel="noreferrer noopener" className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-brand-700 hover:underline">
                        Track package <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {order.status_history?.length > 0 && (
            <section className="card p-5 sm:p-6" aria-labelledby="history-heading">
              <h2 id="history-heading" className="font-sans text-sm font-bold uppercase tracking-[0.14em] text-stone-500">
                Order timeline
              </h2>
              <ol className="mt-4 space-y-4 border-l-2 border-stone-200 pl-5">
                {[...order.status_history].reverse().map((h, i) => (
                  <li key={`${h.created_at}-${i}`} className="relative">
                    <span className={`absolute -left-[27px] top-1 h-3 w-3 rounded-full border-2 border-white ${i === 0 ? 'bg-indigo-deep' : 'bg-stone-300'}`} />
                    <p className="text-sm font-semibold text-ink-800">{ORDER_STATUS[h.to_status]?.label || humanize(h.to_status)}</p>
                    <p className="text-xs text-stone-500">{formatDateTime(h.created_at)}</p>
                    {h.note && <p className="mt-0.5 text-xs text-stone-600">{h.note}</p>}
                  </li>
                ))}
              </ol>
            </section>
          )}
        </div>

        <aside className="space-y-5">
          <section className="card p-5" aria-labelledby="price-heading">
            <h2 id="price-heading" className="flex items-center gap-2 font-sans text-sm font-bold uppercase tracking-[0.14em] text-stone-500">
              <Receipt className="h-4 w-4" /> Payment summary
            </h2>
            <dl className="mt-4 space-y-2.5 text-sm">
              <div className="flex justify-between">
                <dt className="text-stone-600">Item total (MRP)</dt>
                <dd>{formatPrice(order.mrp_total)}</dd>
              </div>
              {discount > 0 && (
                <div className="flex justify-between">
                  <dt className="text-stone-600">Discount</dt>
                  <dd className="text-emerald-700">− {formatPrice(discount)}</dd>
                </div>
              )}
              {coupon > 0 && (
                <div className="flex justify-between">
                  <dt className="text-stone-600">Coupon {order.coupon_code && <span className="font-semibold">({order.coupon_code})</span>}</dt>
                  <dd className="text-emerald-700">− {formatPrice(coupon)}</dd>
                </div>
              )}
              <div className="flex justify-between">
                <dt className="text-stone-600">Shipping</dt>
                <dd className={toNumber(order.shipping_fee) ? '' : 'text-emerald-700'}>{toNumber(order.shipping_fee) ? formatPrice(order.shipping_fee) : 'FREE'}</dd>
              </div>
              <div className="flex justify-between border-t border-dashed border-stone-200 pt-2.5 text-base font-bold text-ink-900">
                <dt>Total</dt>
                <dd>{formatPrice(order.total)}</dd>
              </div>
              <p className="text-right text-[11px] text-stone-500">Includes GST of {formatPrice(order.tax)}</p>
              {refunded > 0 && (
                <div className="flex justify-between rounded-md bg-stone-100 px-2.5 py-1.5 text-xs font-semibold">
                  <dt>Refunded</dt>
                  <dd>{formatPrice(refunded)}</dd>
                </div>
              )}
              {order.paid_at && <p className="text-xs text-emerald-700">Paid on {formatDateTime(order.paid_at)}</p>}
            </dl>
          </section>

          <section className="card p-5" aria-labelledby="addr-heading">
            <h2 id="addr-heading" className="mb-3 flex items-center gap-2 font-sans text-sm font-bold uppercase tracking-[0.14em] text-stone-500">
              <MapPin className="h-4 w-4" /> Delivery address
            </h2>
            <AddressCard address={order.shipping_address} />
            {order.customer_notes && (
              <p className="mt-3 rounded-md bg-cream-200 px-3 py-2 text-xs text-stone-600">
                <span className="font-semibold">Note:</span> {order.customer_notes}
              </p>
            )}
          </section>

          {order.can_cancel && (
            <Button variant="soft" block className="text-red-700 hover:border-red-300 hover:bg-red-50" onClick={() => setCancelOpen(true)}>
              <PackageX className="h-4 w-4" /> Cancel order
            </Button>
          )}
        </aside>
      </div>

      <CancelModal
        order={order}
        open={cancelOpen}
        onClose={() => setCancelOpen(false)}
        onCancelled={(updated) => {
          setCancelOpen(false)
          setData(updated)
        }}
      />
    </div>
  )
}
