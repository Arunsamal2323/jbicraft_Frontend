import { ORDER_STATUS, PAYMENT_STATUS } from '../../utils/constants'
import { humanize } from '../../utils/format'

const TONES = {
  amber: 'bg-amber-50 text-amber-800 ring-amber-200',
  blue: 'bg-sky-50 text-sky-800 ring-sky-200',
  indigo: 'bg-indigo-50 text-indigo-800 ring-indigo-200',
  green: 'bg-emerald-50 text-emerald-800 ring-emerald-200',
  red: 'bg-red-50 text-red-700 ring-red-200',
  stone: 'bg-stone-100 text-stone-700 ring-stone-200',
}

export default function StatusBadge({ status, kind = 'order', className = '' }) {
  const map = kind === 'payment' ? PAYMENT_STATUS : ORDER_STATUS
  const meta = map[status] || { label: humanize(status), tone: 'stone' }
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold ring-1 ring-inset ${TONES[meta.tone]} ${className}`}>
      <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />
      {meta.label}
    </span>
  )
}
