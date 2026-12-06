/**
 * The bag of a visitor who is NOT signed in. It lives only in this browser (localStorage) —
 * nothing is stored on the server. When the visitor signs in or registers, these items are sent
 * with the login request and merged into their account bag; if they never sign in, nothing is saved.
 * Prices, stock, GST and shipping are always computed by the server (cart/preview).
 */
const KEY = 'kg.guestbag.v1'
const MAX_LINES = 50

const valid = (l) => l && typeof l.id === 'string' && Number.isInteger(l.product_id) && l.product_id > 0 && Number.isInteger(l.quantity) && l.quantity > 0

export function readGuestCart() {
  try {
    const parsed = JSON.parse(localStorage.getItem(KEY) || '[]')
    return Array.isArray(parsed) ? parsed.filter(valid).slice(0, MAX_LINES) : []
  } catch {
    return []
  }
}

export function writeGuestCart(items) {
  try {
    if (items.length) localStorage.setItem(KEY, JSON.stringify(items))
    else localStorage.removeItem(KEY)
  } catch {
    /* storage blocked (private mode): the bag simply won't persist across reloads */
  }
}

export function clearGuestCart() {
  try {
    localStorage.removeItem(KEY)
  } catch {
    /* ignore */
  }
}

function newLineId() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) return crypto.randomUUID().slice(0, 8)
  return Math.random().toString(36).slice(2, 10)
}

/** Adds (or increases) a line. Returns { items, lineId } — lineId is the line to validate on the server. */
export function addGuestLine(items, { productId, variantId = null, quantity = 1 }) {
  const vid = variantId || null
  const next = items.map((l) => ({ ...l }))
  const existing = next.find((l) => l.product_id === productId && (l.variant_id || null) === vid)
  if (existing) {
    existing.quantity += quantity
    return { items: next, lineId: existing.id }
  }
  const line = { id: newLineId(), product_id: productId, variant_id: vid, quantity }
  return { items: [...next, line], lineId: line.id }
}

/** A priced-bag shape with no lines (used when the browser bag is empty, so no request is needed). */
export const emptyCart = () => ({
  items: [],
  item_count: 0,
  mrp_total: '0.00',
  product_discount: '0.00',
  subtotal: '0.00',
  coupon_code: null,
  coupon_discount: '0.00',
  coupon_error: null,
  shipping_method: null,
  shipping_fee: '0.00',
  is_free_shipping: true,
  tax_total: '0.00',
  grand_total: '0.00',
  estimated_delivery_from: null,
  estimated_delivery_to: null,
  has_issues: false,
})
