const KEY = 'kg.checkout.idem'

function uuid() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) return crypto.randomUUID()
  // RFC4122 v4 fallback using getRandomValues.
  const bytes = crypto.getRandomValues(new Uint8Array(16))
  bytes[6] = (bytes[6] & 0x0f) | 0x40
  bytes[8] = (bytes[8] & 0x3f) | 0x80
  const hex = [...bytes].map((b) => b.toString(16).padStart(2, '0')).join('')
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`
}

/**
 * One key per checkout attempt. It survives reloads/retries (sessionStorage) so
 * a timed-out request retried with the same key never creates a second order.
 * It is rotated once an order has been created.
 */
export function getCheckoutKey() {
  try {
    const existing = sessionStorage.getItem(KEY)
    if (existing) return existing
    const fresh = uuid()
    sessionStorage.setItem(KEY, fresh)
    return fresh
  } catch {
    return uuid()
  }
}

export function resetCheckoutKey() {
  try {
    sessionStorage.removeItem(KEY)
  } catch {
    /* storage unavailable — a new key is generated on next use anyway */
  }
}
