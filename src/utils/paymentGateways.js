import { reportPaymentFailure, verifyPayment } from '../api/payments'

const scriptCache = new Map()

function loadScript(src) {
  if (scriptCache.has(src)) return scriptCache.get(src)
  const promise = new Promise((resolve, reject) => {
    const el = document.createElement('script')
    el.src = src
    el.async = true
    el.onload = () => resolve()
    el.onerror = () => {
      scriptCache.delete(src)
      reject(new Error('Could not load the payment gateway. Check your connection and try again.'))
    }
    document.body.appendChild(el)
  })
  scriptCache.set(src, promise)
  return promise
}

/**
 * Open the Razorpay Checkout modal with the server-created order and verify the
 * result server-side. Resolves with {status: 'success'|'failed'|'dismissed', payment?}.
 */
async function payWithRazorpay(payment) {
  const checkout = payment.checkout
  await loadScript('https://checkout.razorpay.com/v1/checkout.js')
  if (!window.Razorpay) throw new Error('Payment gateway failed to initialise.')

  return new Promise((resolve) => {
    let settled = false
    const finish = (result) => {
      if (!settled) {
        settled = true
        resolve(result)
      }
    }
    const rzp = new window.Razorpay({
      key: checkout.key_id,
      order_id: checkout.razorpay_order_id,
      amount: checkout.amount,
      currency: checkout.currency,
      name: checkout.name,
      description: checkout.description,
      prefill: checkout.prefill,
      notes: checkout.notes,
      theme: { color: '#c85018' },
      handler: async (response) => {
        try {
          const { data } = await verifyPayment({
            payment_id: payment.id,
            razorpay_order_id: response.razorpay_order_id,
            razorpay_payment_id: response.razorpay_payment_id,
            razorpay_signature: response.razorpay_signature,
          })
          finish({ status: data.status === 'SUCCESS' ? 'success' : data.status === 'FAILED' ? 'failed' : 'processing', payment: data })
        } catch (error) {
          finish({ status: 'failed', error })
        }
      },
      modal: {
        ondismiss: async () => {
          if (settled) return
          try {
            await reportPaymentFailure(payment.id, 'Payment cancelled by user')
          } catch {
            /* best effort */
          }
          finish({ status: 'dismissed' })
        },
      },
    })
    rzp.on('payment.failed', async (response) => {
      try {
        await reportPaymentFailure(payment.id, response?.error?.description || 'Payment failed')
      } catch {
        /* best effort */
      }
      // Razorpay keeps its modal open for retries; the final outcome arrives via handler/ondismiss.
    })
    rzp.open()
  })
}

/** Cashfree redirects to the backend-configured return URL (/payment/return?order_id=...). */
async function payWithCashfree(payment) {
  const checkout = payment.checkout
  await loadScript('https://sdk.cashfree.com/js/v3/cashfree.js')
  if (!window.Cashfree) throw new Error('Payment gateway failed to initialise.')
  const cashfree = window.Cashfree({ mode: checkout.environment === 'production' ? 'production' : 'sandbox' })
  sessionStorage.setItem('kg.cf.payment', JSON.stringify({ paymentId: payment.id, orderId: payment.order }))
  await cashfree.checkout({ paymentSessionId: checkout.payment_session_id, redirectTarget: '_self' })
  return { status: 'redirected' }
}

export async function startGatewayPayment(payment) {
  if (!payment?.checkout) throw new Error('This payment cannot be started. Please retry from your order page.')
  const provider = payment.checkout.provider || payment.provider
  if (provider === 'RAZORPAY') return payWithRazorpay(payment)
  if (provider === 'CASHFREE') return payWithCashfree(payment)
  throw new Error('Unsupported payment provider.')
}
