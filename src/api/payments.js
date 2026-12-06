import { api } from './client'

/** Create/reuse a gateway order for an unpaid order → Payment (with `checkout` payload). */
export const initiatePayment = (orderId, provider) =>
  api.post('payments/initiate/', provider ? { order_id: orderId, provider } : { order_id: orderId })

/** Server-side verification (Razorpay signature or Cashfree order lookup) → Payment */
export const verifyPayment = (payload) => api.post('payments/verify/', payload)

/** Record a client-side failure / dismissal. */
export const reportPaymentFailure = (paymentId, reason) =>
  api.post('payments/failure/', { payment_id: paymentId, reason })
