import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AlertTriangle, CreditCard, Lock, MapPin, Plus, ShieldCheck, ShoppingBag, Truck } from 'lucide-react'
import { createAddress, getAddresses } from '../api/addresses'
import { getPaymentProviders, getShippingMethods, placeOrder } from '../api/checkout'
import CartSummary from '../components/cart/CartSummary'
import CouponBox from '../components/cart/CouponBox'
import Button from '../components/common/Button'
import Modal from '../components/common/Modal'
import SmartImage from '../components/common/SmartImage'
import { PageLoader } from '../components/common/Spinner'
import { EmptyState, ErrorState, InlineAlert } from '../components/common/States'
import AddressCard from '../components/checkout/AddressCard'
import AddressForm from '../components/forms/AddressForm'
import { TextArea } from '../components/forms/Fields'
import { useCart } from '../context/CartContext'
import { useToast } from '../context/ToastContext'
import { useAsync } from '../hooks/useAsync'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { PAYMENT_PROVIDERS } from '../utils/constants'
import { formatPrice, toNumber } from '../utils/format'
import { getCheckoutKey, resetCheckoutKey } from '../utils/idempotency'
import { startGatewayPayment } from '../utils/paymentGateways'

function Step({ number, title, icon: Icon, children, aside }) {
  return (
    <section className="card p-5 sm:p-6" aria-labelledby={`step-${number}`}>
      <div className="mb-5 flex items-center justify-between gap-3">
        <h2 id={`step-${number}`} className="flex items-center gap-3 font-sans text-base font-bold text-ink-800">
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-indigo-deep text-xs font-bold text-white">{number}</span>
          <Icon className="h-4 w-4 text-brand-600" /> {title}
        </h2>
        {aside}
      </div>
      {children}
    </section>
  )
}

function RadioCard({ checked, onChange, name, value, children, disabled }) {
  return (
    <label
      className={`flex cursor-pointer gap-3 rounded-xl border-2 p-4 transition-all ${
        checked ? 'border-indigo-deep bg-indigo-50/40 shadow-sm' : 'border-stone-200 hover:border-stone-400'
      } ${disabled ? 'pointer-events-none opacity-50' : ''}`}
    >
      <input type="radio" name={name} value={value} checked={checked} onChange={onChange} disabled={disabled} className="mt-1 h-4 w-4 shrink-0 accent-indigo-deep" />
      <div className="min-w-0 flex-1">{children}</div>
    </label>
  )
}

export default function Checkout() {
  useDocumentTitle('Checkout')
  const navigate = useNavigate()
  const toast = useToast()
  const { cart, items, refresh, status: cartStatus, error: cartError } = useCart()

  const addressesReq = useAsync(() => getAddresses(), [])
  const methodsReq = useAsync(() => getShippingMethods(), [])
  const providersReq = useAsync(() => getPaymentProviders(), [])

  const addresses = useMemo(() => (Array.isArray(addressesReq.data) ? addressesReq.data : []), [addressesReq.data])
  const methods = useMemo(() => (Array.isArray(methodsReq.data) ? methodsReq.data.filter((m) => m.is_active !== false) : []), [methodsReq.data])
  const providers = providersReq.data?.providers || []

  const [addressId, setAddressId] = useState(null)
  const [methodCode, setMethodCode] = useState(null)
  const [provider, setProvider] = useState(null)
  const [notes, setNotes] = useState('')
  const [adding, setAdding] = useState(false)
  const [placing, setPlacing] = useState(false)
  const [placeError, setPlaceError] = useState(null)
  const [quoting, setQuoting] = useState(false)

  // Sensible defaults once data arrives (render-time adjustment, no effect needed).
  const defaultAddressId = (addresses.find((a) => a.is_default) || addresses[0])?.id || null
  const selectedAddressId = addresses.some((a) => a.id === addressId) ? addressId : defaultAddressId
  const selectedMethod = methodCode || cart?.shipping_method || (methods.find((m) => m.is_default) || methods[0])?.code || null
  const selectedProvider = providers.includes(provider) ? provider : providers[0] || null

  // Re-price the cart for the chosen shipping method; restore the default quote on leave.
  useEffect(() => {
    refresh(undefined).catch(() => {})
    return () => {
      refresh(null).catch(() => {})
    }
  }, [refresh])

  const chooseMethod = async (code) => {
    setMethodCode(code)
    setQuoting(true)
    try {
      await refresh(code)
    } catch (e) {
      toast.error(e.message)
    } finally {
      setQuoting(false)
    }
  }

  const addAddress = async (payload) => {
    const { data } = await createAddress(payload)
    toast.success('Address added.')
    setAdding(false)
    addressesReq.reload()
    setAddressId(data.id)
  }

  const submit = async () => {
    setPlaceError(null)
    if (!selectedAddressId) {
      setPlaceError('Please add or select a delivery address.')
      return
    }
    setPlacing(true)
    const key = getCheckoutKey()
    try {
      const { data, message } = await placeOrder(
        {
          address_id: selectedAddressId,
          shipping_method: selectedMethod || '',
          notes: notes.trim(),
          payment_provider: selectedProvider || '',
          initiate_payment: Boolean(selectedProvider),
        },
        key,
      )
      // The order exists now; never reuse this key for a different attempt.
      resetCheckoutKey()
      refresh(null).catch(() => {})
      const order = data.order
      const orderUrl = `/orders/${order.id}`

      if (data.payment?.checkout) {
        try {
          const result = await startGatewayPayment(data.payment)
          if (result.status === 'redirected') return
          if (result.status === 'success') {
            navigate(orderUrl, { replace: true, state: { placed: true, paid: true } })
          } else {
            navigate(orderUrl, {
              replace: true,
              state: { placed: true, paymentNotice: result.status === 'dismissed' ? 'Payment was not completed. You can retry from this page before the reservation expires.' : result.error?.message || 'Payment did not go through. You can retry from this page.' },
            })
          }
        } catch (gatewayError) {
          navigate(orderUrl, { replace: true, state: { placed: true, paymentNotice: gatewayError.message } })
        }
        return
      }

      navigate(orderUrl, {
        replace: true,
        state: { placed: true, paymentNotice: data.payment_error ? `Your order is reserved, but payment could not be started: ${data.payment_error}` : message },
      })
    } catch (error) {
      setPlaceError(error.message)
      if (error.status === 409 || error.status === 400) refresh().catch(() => {})
    } finally {
      setPlacing(false)
    }
  }

  if (cartStatus === 'error' && !cart) {
    return (
      <div className="container-page">
        <ErrorState error={cartError} onRetry={() => refresh().catch(() => {})} />
      </div>
    )
  }
  if (!cart) return <PageLoader label="Preparing checkout…" />
  if (!items.length && !placing) {
    return (
      <div className="container-page">
        <EmptyState icon={ShoppingBag} title="Your bag is empty" description="Add something you love before checking out." action={<Button to="/products">Continue shopping</Button>} />
      </div>
    )
  }

  const blocking = cart.has_issues
  const canPlace = !blocking && Boolean(selectedAddressId) && !quoting && !placing

  return (
    <div className="bg-cream-100/60">
      <div className="container-page py-8 sm:py-12">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="eyebrow">Secure checkout</p>
            <h1 className="mt-2 text-3xl font-semibold sm:text-4xl">Checkout</h1>
          </div>
          <p className="flex items-center gap-1.5 text-xs text-stone-500">
            <Lock className="h-3.5 w-3.5" /> Prices, taxes and discounts are verified by our server
          </p>
        </div>

        <div className="grid gap-8 lg:grid-cols-[1fr_400px]">
          <div className="space-y-5">
            {blocking && (
              <InlineAlert tone="warning">
                <span className="flex items-start gap-2">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>
                    Some items in your bag are unavailable or exceed stock. <Link to="/cart" className="font-semibold underline">Review your bag</Link> to continue.
                  </span>
                </span>
              </InlineAlert>
            )}

            <Step
              number={1}
              title="Delivery address"
              icon={MapPin}
              aside={
                addresses.length > 0 && (
                  <Button size="sm" variant="soft" onClick={() => setAdding(true)}>
                    <Plus className="h-3.5 w-3.5" /> New address
                  </Button>
                )
              }
            >
              {addressesReq.error ? (
                <ErrorState compact error={addressesReq.error} onRetry={addressesReq.reload} />
              ) : addressesReq.loading && !addressesReq.data ? (
                <div className="skeleton h-24 w-full rounded-xl" />
              ) : !addresses.length ? (
                <div className="rounded-xl border-2 border-dashed border-stone-300 p-6 text-center">
                  <p className="text-sm text-stone-600">You have no saved addresses yet.</p>
                  <Button className="mt-4" onClick={() => setAdding(true)}>
                    <Plus className="h-4 w-4" /> Add delivery address
                  </Button>
                </div>
              ) : (
                <div className="grid gap-3 md:grid-cols-2">
                  {addresses.map((address) => (
                    <RadioCard key={address.id} name="address" value={address.id} checked={selectedAddressId === address.id} onChange={() => setAddressId(address.id)}>
                      <AddressCard
                        address={address}
                        compact
                        badge={address.is_default && <span className="rounded bg-indigo-deep px-1.5 py-0.5 text-[10px] font-bold uppercase text-white">Default</span>}
                      />
                    </RadioCard>
                  ))}
                </div>
              )}
            </Step>

            <Step number={2} title="Delivery method" icon={Truck}>
              {methodsReq.error ? (
                <ErrorState compact error={methodsReq.error} onRetry={methodsReq.reload} />
              ) : (
                <div className="grid gap-3 md:grid-cols-2">
                  {methods.map((m) => {
                    const orderValue = toNumber(cart.subtotal) - toNumber(cart.coupon_discount)
                    const free = m.free_shipping_threshold && orderValue >= toNumber(m.free_shipping_threshold)
                    return (
                      <RadioCard key={m.code} name="shipping" value={m.code} checked={selectedMethod === m.code} onChange={() => chooseMethod(m.code)} disabled={quoting}>
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <p className="text-sm font-semibold text-ink-800">{m.name}</p>
                            <p className="mt-0.5 text-xs text-stone-500">
                              {m.description || `Delivered in ${m.min_delivery_days === m.max_delivery_days ? m.min_delivery_days : `${m.min_delivery_days}–${m.max_delivery_days}`} business days`}
                            </p>
                          </div>
                          <p className={`shrink-0 text-sm font-bold ${free ? 'text-emerald-700' : 'text-ink-800'}`}>{free ? 'FREE' : formatPrice(m.base_fee)}</p>
                        </div>
                        {m.free_shipping_threshold && !free && <p className="mt-2 text-[11px] text-stone-500">Free on orders above {formatPrice(m.free_shipping_threshold)}</p>}
                      </RadioCard>
                    )
                  })}
                </div>
              )}
            </Step>

            <Step number={3} title="Payment method" icon={CreditCard}>
              {providersReq.loading && !providersReq.data ? (
                <div className="skeleton h-16 w-full rounded-xl" />
              ) : providers.length ? (
                <div className="grid gap-3 md:grid-cols-2">
                  {providers.map((p) => (
                    <RadioCard key={p} name="provider" value={p} checked={selectedProvider === p} onChange={() => setProvider(p)}>
                      <p className="text-sm font-semibold text-ink-800">{PAYMENT_PROVIDERS[p]?.label || p}</p>
                      <p className="mt-0.5 text-xs text-stone-500">{PAYMENT_PROVIDERS[p]?.description || 'Secure online payment'}</p>
                    </RadioCard>
                  ))}
                </div>
              ) : (
                <InlineAlert tone="info">
                  Online payment is not available right now. You can still place your order — your items will be reserved and you can complete
                  payment from the order page once payments are enabled.
                </InlineAlert>
              )}
              <p className="mt-4 flex items-center gap-2 text-xs text-stone-500">
                <ShieldCheck className="h-4 w-4 text-emerald-600" /> Card details are entered on the payment partner&apos;s secure page and never stored by us.
              </p>
            </Step>

            <Step number={4} title="Review items" icon={ShoppingBag}>
              <ul className="divide-y divide-stone-100">
                {items.map((line) => (
                  <li key={line.id} className="flex items-center gap-4 py-3">
                    <SmartImage src={line.image} alt="" label={line.product_name} className="h-16 w-14 shrink-0 rounded border border-stone-200" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-ink-800">{line.product_name}</p>
                      <p className="text-xs text-stone-500">
                        {line.variant_name ? `${line.variant_name} · ` : ''}Qty {line.quantity}
                      </p>
                      {line.issues?.length > 0 && <p className="text-xs font-semibold text-red-600">{line.issues[0]}</p>}
                    </div>
                    <p className="text-sm font-bold text-ink-900">{formatPrice(line.final_total)}</p>
                  </li>
                ))}
              </ul>
              <TextArea
                className="mt-4"
                label="Order notes (optional)"
                placeholder="Gift message or delivery instructions"
                rows={2}
                maxLength={500}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                hint={`${notes.length}/500`}
              />
            </Step>
          </div>

          <aside className="space-y-4 lg:sticky lg:top-28 lg:self-start">
            <CouponBox />
            <div className={quoting ? 'pointer-events-none opacity-60 transition-opacity' : ''}>
              <CartSummary cart={cart} title="Order summary">
                {placeError && (
                  <InlineAlert className="mb-4">
                    {placeError}
                  </InlineAlert>
                )}
                <Button block size="lg" onClick={submit} loading={placing} disabled={!canPlace}>
                  {selectedProvider && selectedProvider !== 'COD' ? `Place order & pay ${formatPrice(cart.grand_total)}` : `Place order · ${formatPrice(cart.grand_total)}`}
                </Button>
                <p className="mt-3 text-center text-[11px] leading-relaxed text-stone-500">
                  By placing this order you agree to our terms. Stock is reserved for a limited time while payment is pending.
                </p>
              </CartSummary>
            </div>
          </aside>
        </div>
      </div>

      <Modal open={adding} onClose={() => setAdding(false)} title="Add a delivery address" size="lg">
        {adding && <AddressForm initial={{ is_default: !addresses.length }} onSubmit={addAddress} onCancel={() => setAdding(false)} submitLabel="Save & use this address" />}
      </Modal>
    </div>
  )
}
