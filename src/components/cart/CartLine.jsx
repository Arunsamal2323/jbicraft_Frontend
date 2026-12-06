import { Link } from 'react-router-dom'
import { AlertTriangle, Heart, Trash2 } from 'lucide-react'
import { useCart } from '../../context/CartContext'
import { useToast } from '../../context/ToastContext'
import { useWishlist } from '../../context/WishlistContext'
import { MAX_QTY_PER_LINE } from '../../utils/constants'
import { formatPrice, toNumber } from '../../utils/format'
import QuantityStepper from '../common/QuantityStepper'
import SmartImage from '../common/SmartImage'

export default function CartLine({ line }) {
  const { updateItem, removeItem, pending } = useCart()
  const wishlist = useWishlist()
  const toast = useToast()
  const busy = Boolean(pending[line.id])
  const maxQty = Math.max(1, Math.min(MAX_QTY_PER_LINE, Math.max(line.available_quantity, line.quantity)))
  const href = `/products/${line.product_slug}`
  const discount = toNumber(line.product_discount)

  const setQty = async (qty) => {
    try {
      await updateItem(line.id, qty)
    } catch (error) {
      toast.error(error.message)
    }
  }

  const remove = async () => {
    try {
      await removeItem(line.id)
      toast.info(`${line.product_name} was removed from your bag.`)
    } catch (error) {
      toast.error(error.message)
    }
  }

  const saveForLater = async () => {
    try {
      if (!wishlist.has(line.product_id)) await wishlist.add(line.product_id, line.variant_id)
      await removeItem(line.id)
      toast.success('Moved to your wishlist.')
    } catch (error) {
      toast.error(error.message)
    }
  }

  return (
    <li className={`flex gap-4 py-5 transition-opacity sm:gap-5 ${busy ? 'opacity-60' : ''}`}>
      <Link to={href} className="shrink-0">
        <SmartImage src={line.image} alt={line.product_name} label={line.product_name} className="h-28 w-24 rounded-md border border-stone-200 sm:h-32 sm:w-28" />
      </Link>
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <Link to={href} className="line-clamp-2 font-serif text-[15px] leading-snug text-ink-800 hover:text-brand-700 sm:text-base">
              {line.product_name}
            </Link>
            {line.variant_name && <p className="mt-0.5 text-xs text-stone-500">{line.variant_name}</p>}
            <p className="mt-0.5 text-[11px] text-stone-400">SKU {line.sku}</p>
          </div>
          <div className="shrink-0 text-right">
            <p className="text-sm font-bold text-ink-900 sm:text-base">{formatPrice(line.line_total)}</p>
            {discount > 0 && <p className="text-xs text-stone-400 line-through">{formatPrice(line.line_mrp)}</p>}
          </div>
        </div>

        <p className="mt-1 text-xs text-stone-500">
          {formatPrice(line.unit_price)} each
          {discount > 0 && <span className="ml-2 font-semibold text-emerald-700">Saving {formatPrice(discount)}</span>}
        </p>

        {line.issues?.length > 0 && (
          <ul className="mt-2 space-y-1" role="alert">
            {line.issues.map((issue) => (
              <li key={issue} className="flex items-center gap-1.5 text-xs font-semibold text-red-600">
                <AlertTriangle className="h-3.5 w-3.5" /> {issue}
              </li>
            ))}
          </ul>
        )}

        <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-2 pt-3">
          <QuantityStepper size="sm" value={line.quantity} onChange={setQty} max={maxQty} loading={busy} label={`Quantity for ${line.product_name}`} />
          <button type="button" onClick={saveForLater} disabled={busy} className="inline-flex items-center gap-1 text-xs font-semibold text-stone-500 hover:text-brand-700 disabled:opacity-50">
            <Heart className="h-3.5 w-3.5" /> Save for later
          </button>
          <button type="button" onClick={remove} disabled={busy} className="inline-flex items-center gap-1 text-xs font-semibold text-stone-500 hover:text-red-700 disabled:opacity-50">
            <Trash2 className="h-3.5 w-3.5" /> Remove
          </button>
        </div>
      </div>
    </li>
  )
}
