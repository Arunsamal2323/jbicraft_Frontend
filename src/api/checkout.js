import { api } from './client'

/** GET shipping/methods/ → ShippingMethod[] */
export const getShippingMethods = () => api.get('shipping/methods/')

/** POST shipping/estimate/ {pincode, order_value?, shipping_method?} */
export const estimateShipping = (payload) => api.post('shipping/estimate/', payload)

/** GET payments/providers/ → {providers: ["RAZORPAY", ...]} (only configured gateways) */
export const getPaymentProviders = () => api.get('payments/providers/')

/**
 * POST checkout/ with the mandatory Idempotency-Key header.
 * Body: {address_id, shipping_method?, notes?, payment_provider?, initiate_payment}
 * → {order: OrderDetail, payment: Payment|null, payment_error: string|null}
 */
export const placeOrder = (payload, idempotencyKey) =>
  api.post('checkout/', payload, { headers: { 'Idempotency-Key': idempotencyKey } })
