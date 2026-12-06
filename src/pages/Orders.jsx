import { Link, useSearchParams } from 'react-router-dom'
import { ChevronRight, Package } from 'lucide-react'
import { getOrders } from '../api/orders'
import Button from '../components/common/Button'
import Pagination from '../components/common/Pagination'
import { EmptyState, ErrorState, Skeleton } from '../components/common/States'
import StatusBadge from '../components/common/StatusBadge'
import { AccountHeader } from '../components/layout/AccountLayout'
import { useAsync } from '../hooks/useAsync'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { ORDER_FILTERS } from '../utils/constants'
import { formatDate, formatPrice, pluralize } from '../utils/format'

const PAGE_SIZE = 10

export default function Orders() {
  useDocumentTitle('My orders')
  const [params, setParams] = useSearchParams()
  const status = params.get('status') || ''
  const page = Math.max(1, Number(params.get('page')) || 1)
  const { data, loading, error, reload } = useAsync(
    ({ signal }) => getOrders({ status: status || undefined, page, page_size: PAGE_SIZE, ordering: '-created_at' }, { signal }),
    [status, page],
  )
  const orders = data?.results || []
  const pageCount = data ? Math.ceil(data.count / PAGE_SIZE) : 0

  const setFilter = (patch) => {
    const next = new URLSearchParams(params)
    Object.entries(patch).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)))
    setParams(next)
  }

  return (
    <div>
      <AccountHeader title="My orders" description="Track, manage and pay for your orders." />
      <div className="scrollbar-none -mx-4 mb-5 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:px-0" role="tablist" aria-label="Filter orders">
        {ORDER_FILTERS.map((f) => (
          <button
            key={f.value || 'all'}
            type="button"
            role="tab"
            aria-selected={status === f.value}
            onClick={() => setFilter({ status: f.value, page: '' })}
            className={`shrink-0 rounded-full border px-4 py-1.5 text-xs font-semibold transition-colors ${
              status === f.value ? 'border-indigo-deep bg-indigo-deep text-white' : 'border-stone-200 bg-white text-stone-600 hover:border-stone-400'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {error ? (
        <ErrorState error={error} onRetry={reload} />
      ) : loading && !data ? (
        <div className="space-y-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="card flex items-center justify-between p-5">
              <div className="space-y-2">
                <Skeleton className="h-4 w-40" />
                <Skeleton className="h-3 w-28" />
              </div>
              <Skeleton className="h-6 w-24 rounded-full" />
            </div>
          ))}
        </div>
      ) : !orders.length ? (
        <div className="card">
          <EmptyState
            icon={Package}
            title={status ? 'No orders with this status' : 'No orders yet'}
            description={status ? 'Try a different filter.' : 'When you place an order, it will appear here so you can track it.'}
            action={!status && <Button to="/products">Start shopping</Button>}
          />
        </div>
      ) : (
        <ul className={`space-y-3 transition-opacity ${loading ? 'opacity-60' : ''}`}>
          {orders.map((order) => (
            <li key={order.id}>
              <Link to={`/orders/${order.id}`} className="card group flex flex-wrap items-center gap-4 p-5 transition-shadow hover:shadow-lift">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-cream-300 text-brand-700">
                  <Package className="h-5 w-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-ink-800">Order #{order.order_number}</p>
                  <p className="mt-0.5 text-xs text-stone-500">
                    Placed {formatDate(order.created_at)} · {pluralize(order.item_count, 'item')}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge status={order.status} />
                  {order.payment_status !== 'PAID' && !(order.status === 'CANCELLED' && order.payment_status === 'PENDING') && (
                    <StatusBadge status={order.payment_status} kind="payment" />
                  )}
                </div>
                <p className="w-full text-right text-base font-bold text-ink-900 sm:w-auto">{formatPrice(order.total)}</p>
                <ChevronRight className="hidden h-5 w-5 text-stone-400 transition-transform group-hover:translate-x-1 sm:block" />
              </Link>
            </li>
          ))}
        </ul>
      )}
      <Pagination className="mt-6 justify-center" page={page} pageCount={pageCount} onChange={(p) => setFilter({ page: p > 1 ? String(p) : '' })} />
    </div>
  )
}
