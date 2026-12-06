import { useEffect, useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { XCircle } from 'lucide-react'
import { verifyPayment } from '../api/payments'
import Button from '../components/common/Button'
import { PageLoader } from '../components/common/Spinner'
import { EmptyState } from '../components/common/States'
import { useDocumentTitle } from '../hooks/useDocumentTitle'

/** Return URL for redirect-based gateways (Cashfree): verify server-side, then show the order. */
export default function PaymentReturn() {
  useDocumentTitle('Confirming payment')
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const providerOrderId = params.get('order_id')
  const [error, setError] = useState(providerOrderId ? null : 'Missing payment reference.')
  const started = useRef(false)

  useEffect(() => {
    if (!providerOrderId || started.current) return
    started.current = true
    let pending = null
    try {
      pending = JSON.parse(sessionStorage.getItem('kg.cf.payment') || 'null')
    } catch {
      pending = null
    }
    verifyPayment({ cashfree_order_id: providerOrderId, provider_order_id: providerOrderId, ...(pending?.paymentId ? { payment_id: pending.paymentId } : {}) })
      .then(({ data }) => {
        sessionStorage.removeItem('kg.cf.payment')
        const paid = data.status === 'SUCCESS'
        navigate(`/orders/${data.order}`, {
          replace: true,
          state: { placed: true, paid, paymentNotice: paid ? null : 'Payment was not completed. You can retry from this page.' },
        })
      })
      .catch((e) => setError(e.message))
  }, [providerOrderId, navigate])

  if (error) {
    return (
      <div className="container-page">
        <EmptyState
          icon={XCircle}
          title="We couldn't confirm your payment"
          description={`${error} If money was debited, it will be reconciled automatically — check your order status shortly.`}
          action={<Button to="/orders">Go to my orders</Button>}
        />
      </div>
    )
  }
  return <PageLoader label="Confirming your payment securely…" />
}
